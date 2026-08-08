FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace

COPY pom.xml ./
COPY common-core/pom.xml     common-core/pom.xml
COPY common-web/pom.xml      common-web/pom.xml
COPY auth-service/pom.xml    auth-service/pom.xml
COPY profile-service/pom.xml profile-service/pom.xml
COPY post-service/pom.xml    post-service/pom.xml
COPY api-gateway/pom.xml     api-gateway/pom.xml

RUN mvn -B -q -pl api-gateway -am dependency:go-offline \
      -DskipTests -DexcludeGroupIds=com.pty.social

COPY common-core/src common-core/src
COPY api-gateway/src api-gateway/src

RUN mvn -B -pl api-gateway -am -DskipTests package

FROM eclipse-temurin:21-jre-alpine

RUN apk add --no-cache curl \
 && addgroup -S app \
 && adduser -S -G app -h /app app

WORKDIR /app

COPY --from=build --chown=app:app /workspace/api-gateway/target/api-gateway.jar /app/app.jar

USER app

ENV SPRING_PROFILES_ACTIVE=json
ENV SERVER_PORT=8080

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=3s --start-period=45s --retries=10 \
  CMD curl -fsS http://localhost:8080/actuator/health/readiness || exit 1

ENTRYPOINT ["java","-XX:MaxRAMPercentage=75","-jar","app.jar"]
