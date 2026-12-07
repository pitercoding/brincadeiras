package com.brincadeiras.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Metadata of the generated OpenAPI document and the admin-key security scheme. */
@Configuration
public class OpenApiConfig {

    /** Name of the security scheme referenced by the operations that need the admin key. */
    public static final String ADMIN_KEY_SCHEME = "adminKey";

    @Bean
    public OpenAPI brincadeirasOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Brincadeiras API")
                        .description("""
                                REST API for browsing, creating and generating play activities for children.
                                Reading and creating activities is public. Updating and deleting requires the
                                admin key, sent in the X-Admin-Key header (use the Authorize button).
                                AI generation is rate limited per client IP.""")
                        .version("1.0")
                        .contact(new Contact().name("Brincadeiras").url("https://github.com/pitercoding/brincadeiras"))
                        .license(new License().name("MIT").url("https://opensource.org/licenses/MIT")))
                .components(new Components().addSecuritySchemes(ADMIN_KEY_SCHEME,
                        new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.HEADER)
                                .name(AdminKeyFilter.HEADER)
                                .description("Admin key required to update or delete activities")));
    }
}
