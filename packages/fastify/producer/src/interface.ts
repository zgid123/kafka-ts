import type { IPublishParams, Producer, RecordMetadata } from '@kafka-ts/core';

export type TGetProducerFunc = (clientId?: string) => Producer;

export type TPublishFunc = (
  params: IPublishParams,
) => Promise<RecordMetadata[]>;
