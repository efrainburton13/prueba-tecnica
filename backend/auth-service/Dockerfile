FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace

COPY pom.xml ./
COPY common-core/pom.xml   common-core/pom.xml
COPY common-web/pom.xml    common-web/pom.xml
COPY auth-service/pom.xml  auth-service/pom.xml
COPY profile-service/pom.xml profile-service/pom.xml
COPY post-service/pom.xml  post-service/pom.xml
COPY api-gateway/pom.xml   api-gateway/pom.xml

RUN mvn -B -q -pl auth-service -am dependency:go-offline \
      -DskipTests -DexcludeGroupIds=com.pty.social

COPY common-core/src   common-core/src
COPY common-web/src    common-web/src
COPY auth-service/src  auth-service/src

RUN mvn -B -pl auth-service -am -DskipTests package

FROM eclipse-temurin:21-jre-alpine

RUN apk add --no-cache curl \
 && addgroup -S app \
 && adduser -S -G app -h /app app

WORKDIR /app

COPY --from=build --chown=app:app /workspace/auth-service/target/auth-service.jar /app/app.jar

USER app

ENV SPRING_PROFILES_ACTIVE=json
ENV SERVER_PORT=8081

EXPOSE 8081

HEALTHCHECK --interval=15s --timeout=3s --start-period=60s --retries=10 \
  CMD curl -fsS http://localhost:8081/actuator/health/readiness || exit 1

ENTRYPOINT ["java","-XX:MaxRAMPercentage=75","-jar","app.jar"]
