package com.brincadeiras;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Checks that the whole application context starts. The properties below make it
 * independent from real secrets: the MongoDB client connects lazily, so no server
 * is needed, and a local application-secret.properties file is overridden.
 */
@SpringBootTest(properties = {
        "spring.data.mongodb.uri=mongodb://localhost:27017/brincadeiras-test",
        "spring.data.mongodb.database=brincadeiras-test",
        "openai.api.key=test-key",
        "app.admin-key=test-admin-key"
})
class BrincadeirasBackendApplicationTests {

    @Test
    void contextLoads() {
    }

}
