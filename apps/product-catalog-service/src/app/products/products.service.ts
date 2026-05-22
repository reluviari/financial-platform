import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  PLAN_VERTICALS,
  ProductVertical,
  VERTICAL_DEFAULT_CERTS,
} from '@platform/domain-types';
import { KafkaTopics } from '@platform/event-schemas';
import { OutboxService } from '@platform/outbox';
import axios from 'axios';
import { DataSource, Repository } from 'typeorm';
import { ProductEntity } from '../entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';

export interface AvailableProductView {
  productId: string;
  name: string;
  vertical: ProductVertical;
  institutionIds: string[];
  eligible: boolean;
  reasons: string[];
}

@Injectable()
export class ProductsService {
  private readonly bankerServiceUrl =
    process.env['BANKER_SERVICE_URL'] ?? 'http://localhost:3002';

  constructor(
    @InjectRepository(ProductEntity)
    private readonly products: Repository<ProductEntity>,
    private readonly outbox: OutboxService,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateProductDto, correlationId: string): Promise<ProductEntity> {
    const rules = {
      requiredCertifications:
        dto.eligibilityRules.requiredCertifications ??
        VERTICAL_DEFAULT_CERTS[dto.vertical] ??
        ['CPA-10'],
      allowedPlans: dto.eligibilityRules.allowedPlans ?? ['free', 'basic', 'premium'],
      agreementTypes: dto.eligibilityRules.agreementTypes ?? [],
    };
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(ProductEntity);
      const product = repo.create({
        ...dto,
        status: 'active',
        eligibilityRules: rules,
        feeStructure: dto.feeStructure ?? {},
      });
      const saved = await repo.save(product);
      await this.outbox.enqueue(
        {
          aggregateType: 'Product',
          aggregateId: saved.id,
          eventName: 'ProductActivated',
          topic: KafkaTopics.Catalog,
          tenant: 'default',
          correlationId,
          payload: {
            productId: saved.id,
            vertical: saved.vertical,
            institutionIds: saved.institutionIds,
          },
        },
        manager,
      );
      return saved;
    });
  }

  async findById(id: string): Promise<ProductEntity> {
    const p = await this.products.findOne({ where: { id } });
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  /** TD-0004-REQ-07: products available to banker X */
  async availableForBanker(bankerId: string): Promise<AvailableProductView[]> {
    const active = await this.products.find({ where: { status: 'active' } });
    const results: AvailableProductView[] = [];
    for (const product of active) {
      const reasons: string[] = [];
      let bankerEligible = true;
      try {
        const { data } = await axios.get<{ eligible: boolean; reasons: string[] }>(
          `${this.bankerServiceUrl}/api/v1/bankers/${bankerId}/eligibility`,
          { params: { vertical: product.vertical }, timeout: 3000 },
        );
        bankerEligible = data.eligible;
        if (!data.eligible) reasons.push(...data.reasons);
      } catch {
        reasons.push('Unable to verify banker eligibility');
        bankerEligible = false;
      }
      const planAllowed = product.eligibilityRules.allowedPlans?.length
        ? true
        : true;
      if (!planAllowed) reasons.push('Plan not allowed for product');
      results.push({
        productId: product.id,
        name: product.name,
        vertical: product.vertical,
        institutionIds: product.institutionIds,
        eligible: bankerEligible && product.status === 'active',
        reasons,
      });
    }
    return results.filter((r) => r.eligible);
  }

  toResponse(product: ProductEntity) {
    return {
      id: product.id,
      name: product.name,
      vertical: product.vertical,
      status: product.status,
      rateMin: Number(product.rateMin),
      rateMax: Number(product.rateMax),
      termMinMonths: product.termMinMonths,
      termMaxMonths: product.termMaxMonths,
      valueMin: Number(product.valueMin),
      valueMax: Number(product.valueMax),
      feeStructure: product.feeStructure,
      eligibilityRules: product.eligibilityRules,
      institutionIds: product.institutionIds,
    };
  }
}
