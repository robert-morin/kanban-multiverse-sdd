FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /workspace

COPY pom.xml ./
RUN mvn -q -DskipTests dependency:go-offline

COPY src ./src
RUN mvn -q -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

COPY --from=build /workspace/target/kanban-spring-boot-1.0.0-preview.jar /app/app.jar

ENV PORT=8080 \
    ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=5 \
  CMD curl -fsS "http://localhost:${PORT}/api/v1/health" || exit 1

ENTRYPOINT ["sh", "-c", "java -jar /app/app.jar --server.port=${PORT:-8080} --allowed.origins=${ALLOWED_ORIGINS:-http://localhost:3000,http://localhost:3001}"]
