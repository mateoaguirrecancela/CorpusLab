package es.udc.fic.corpuslab.common.config;

import java.time.Duration;
import java.util.Map;

import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.cache.CacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.cache.RedisCacheWriter;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext.SerializationPair;

@Configuration
public class RedisCacheConfig {

    private static final Duration PROJECT_METRICS_TTL = Duration.ofMinutes(5);
    private static final Duration PROJECT_PROGRESS_TTL = Duration.ofMinutes(2);

    @Bean
    RedisCacheConfiguration redisCacheConfiguration() {
        return RedisCacheConfiguration.defaultCacheConfig()
                .serializeValuesWith(SerializationPair.fromSerializer(new GenericJackson2JsonRedisSerializer()))
                .disableCachingNullValues();
    }

    @Bean
    @Profile("!test")
    @ConditionalOnMissingBean(CacheManager.class)
    RedisCacheManager redisCacheManager(
            RedisConnectionFactory redisConnectionFactory,
            RedisCacheConfiguration redisCacheConfiguration) {
        // Evictions are asynchronous by default, so a read right after a change could return the old value.
        RedisCacheWriter cacheWriter = RedisCacheWriter.create(redisConnectionFactory,
                writer -> writer.immediateWrites());
        return RedisCacheManager.builder(cacheWriter)
                .cacheDefaults(redisCacheConfiguration)
                .withInitialCacheConfigurations(Map.of(
                        "projectMetrics", redisCacheConfiguration.entryTtl(PROJECT_METRICS_TTL),
                        "projectProgress", redisCacheConfiguration.entryTtl(PROJECT_PROGRESS_TTL)))
                // Evicting before the commit would let a concurrent read cache the old value again.
                .transactionAware()
                .build();
    }

}
