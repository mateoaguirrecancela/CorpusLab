package es.udc.fic.corpuslab.common.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cache.Cache;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.support.TransactionTemplate;

import es.udc.fic.corpuslab.AbstractIntegrationTest;

/**
 * The test profile replaces the Redis cache with an in-memory one, so the production one is built here.
 */
@SpringBootTest
@ActiveProfiles("test")
class RedisCacheConfigIntegrationTest extends AbstractIntegrationTest {

    private static final long KEY = 1L;

    @Autowired
    private RedisConnectionFactory redisConnectionFactory;

    @Autowired
    private TransactionTemplate transactionTemplate;

    private Cache cache;

    @BeforeEach
    void setUp() {
        RedisCacheConfig config = new RedisCacheConfig();
        RedisCacheManager cacheManager = config.redisCacheManager(
                redisConnectionFactory, config.redisCacheConfiguration());
        cacheManager.afterPropertiesSet();
        cache = cacheManager.getCache("projectProgress");
        cache.put(KEY, 50);
    }

    @Test
    void evictionShouldWaitForTheCommit() {
        transactionTemplate.executeWithoutResult(status -> {
            cache.evict(KEY);
            assertThat(cache.get(KEY)).as("before the commit").isNotNull();
        });

        assertThat(cache.get(KEY)).as("after the commit").isNull();
    }

    @Test
    void evictionShouldBeDiscardedOnRollback() {
        transactionTemplate.executeWithoutResult(status -> {
            cache.evict(KEY);
            status.setRollbackOnly();
        });

        assertThat(cache.get(KEY)).isNotNull();
    }
}
