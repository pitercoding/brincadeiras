# Stage 1: build and test with Maven
FROM maven:3.10.0-eclipse-temurin-27 AS build
WORKDIR /app

# Resolve dependencies first so this layer is cached until pom.xml changes
COPY pom.xml .
RUN mvn -B -q dependency:go-offline

# Build the JAR; the test suite runs here and fails the image build if it breaks
COPY src ./src
RUN mvn -B package

# Stage 2: runtime image
FROM eclipse-temurin:21-jre
WORKDIR /app

# Run as an unprivileged user
RUN groupadd --system app && useradd --system --gid app --no-create-home app

COPY --from=build --chown=app:app /app/target/*.jar ./app.jar

USER app

# Size the heap from the container memory limit (small free-tier instances)
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"

EXPOSE 8080

# Spring Boot Actuator health endpoint; the start period covers JVM warm-up
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD curl -fsS http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["java", "-jar", "./app.jar"]
