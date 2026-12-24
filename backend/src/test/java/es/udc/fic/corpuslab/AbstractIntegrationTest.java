package es.udc.fic.corpuslab;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.utility.DockerImageName;


public abstract class AbstractIntegrationTest {

    static final GenericContainer<?> REDIS = new GenericContainer<>(DockerImageName.parse("redis:8-alpine")).withExposedPorts(6379);

    static {
        REDIS.start();
    }

    @DynamicPropertySource
    static void redisProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.data.redis.host", REDIS::getHost);
        registry.add("spring.data.redis.port", () -> REDIS.getMappedPort(6379));
    }

    @Autowired
    private JdbcTemplate jdbcTemplate;

    /**
     * All test contexts share one database. It is emptied before each test, in case
     * background work wrote after the previous one, and after it, so that the
     * {@code @DataJpaTest} classes also start clean.
     */
    @BeforeEach
    @AfterEach
    void truncateAllTables() {
        String tables = String.join(", ", jdbcTemplate.queryForList("""
                SELECT quote_ident(tablename)
                FROM pg_tables
                WHERE schemaname = current_schema()
                  AND tablename <> 'flyway_schema_history'
                """, String.class));
        jdbcTemplate.execute("TRUNCATE TABLE " + tables + " CASCADE");
    }
}
