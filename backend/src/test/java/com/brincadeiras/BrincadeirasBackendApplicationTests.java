package com.brincadeiras;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.mongodb.MongoDatabaseFactory;

/**
 * Checks that the whole application context starts. The properties below make it
 * independent from real secrets: the MongoDB client connects lazily, so no server
 * is needed, and a local application-secret.properties file is overridden.
 */
@SpringBootTest(properties = {
        "spring.mongodb.uri=mongodb://localhost:27017/brincadeiras-test",
        "spring.mongodb.database=brincadeiras-test",
        "openai.api.key=test-key",
        "app.admin-key=test-admin-key"
})
class BrincadeirasBackendApplicationTests {

    @Autowired
    private MongoDatabaseFactory mongoDatabaseFactory;

    @Test
    void contextLoads() {
    }

    /**
     * Guards against silently ignored Mongo settings (for example after a property
     * rename in a Spring Boot upgrade): the app would fall back to the default
     * "test" database on localhost instead of the configured one.
     */
    @Test
    void usesConfiguredMongoDatabase() {
        assertThat(mongoDatabaseFactory.getMongoDatabase().getName()).isEqualTo("brincadeiras-test");
    }

}
