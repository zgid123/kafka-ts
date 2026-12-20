import type {
  ConsumerSubscribeTopics,
  TSubscribeOptions,
  TSubscribeType,
} from '@kafka-ts/core';

export interface ISubscribeParams<
  TType extends TSubscribeType = 'batch_message',
> extends ConsumerSubscribeTopics {
  type?: TType;
  clientId?: string;
  options?: TSubscribeOptions<TType>;
}
