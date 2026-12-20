import { createConsumers } from '@kafka-ts/consumer-commons';
import {
  type ConsumerRunConfig,
  DEFAULT_CLIENT,
  type IKafkaConsumerProps,
  KafkaBatchMessageContext,
  KafkaMessageContext,
  parseMessage,
  type TSubscribeOptions,
  type TSubscribeType,
} from '@kafka-ts/core';
import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';

import type {
  TGetConsumerFunc,
  TImplFunc,
  TSubscribeFunc,
  TTopicOptionsProps,
} from './interface';

const kafkaConsumer: FastifyPluginAsync<
  IKafkaConsumerProps | IKafkaConsumerProps[]
> = async (fastify, options) => {
  const clientConsumers = await createConsumers(options);

  const subscribe: TSubscribeFunc = async (subscribeOpts, impl, opts) => {
    const {
      topics,
      fromBeginning,
      type = 'batch_message',
      clientId = DEFAULT_CLIENT,
    } = subscribeOpts;
    const consumer = clientConsumers[clientId];

    if (!consumer) {
      throw `Unknown client ${clientId}`;
    }

    await consumer.subscribe({
      topics,
      fromBeginning,
    });

    let providedOpts: ConsumerRunConfig = {};

    if (type === 'batch_message') {
      providedOpts = {
        eachBatch: async ({ batch, ...rest }) => {
          const { messages } = batch;
          const context = new KafkaBatchMessageContext({
            ...rest,
            batch,
          });

          const formattedMessages = messages.map((message) => {
            return parseMessage(message);
          });

          return impl(formattedMessages, context);
        },
      };
    } else {
      providedOpts = {
        eachMessage: async ({ message, ...rest }) => {
          const context = new KafkaMessageContext({
            ...rest,
            message,
          });

          return impl(
            parseMessage(message),
            context as unknown as KafkaBatchMessageContext, // TODO: fix type
          );
        },
      };
    }

    consumer.run({
      ...opts,
      ...providedOpts,
    });
  };

  const getConsumer: TGetConsumerFunc = (clientId = DEFAULT_CLIENT) => {
    return clientConsumers[clientId];
  };

  fastify.decorate('kafkaConsumer', {
    subscribe: subscribe as FastifyInstance['kafkaConsumer']['subscribe'],
    getConsumer,
  });

  fastify.addHook('onClose', onClose);

  function onClose() {
    Object.values(clientConsumers).forEach((consumer) => {
      consumer.disconnect();
    });
  }
};

export default fp(kafkaConsumer, {
  fastify: '>=3',
  name: '@kafka-ts/fastify-consumer',
});

declare module 'fastify' {
  export interface FastifyInstance {
    kafkaConsumer: {
      getConsumer: TGetConsumerFunc;
      subscribe: <
        TData = unknown,
        TType extends TSubscribeType = 'batch_message',
        TImpl extends TImplFunc<TData, TType> = TImplFunc<TData, TType>,
        TOptions extends TSubscribeOptions<TType> = TSubscribeOptions<TType>,
      >(
        topicOptions: TTopicOptionsProps<TType>,
        impl: TImpl,
        options?: TOptions,
      ) => Promise<void>;
    };
  }
}
