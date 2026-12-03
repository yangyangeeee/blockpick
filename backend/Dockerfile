# 빌드 단계: Gradle로 실행 가능한 jar를 만듦 (테스트는 MySQL이 필요해 배포 빌드에서는 건너뜀)
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY gradlew settings.gradle build.gradle ./
COPY gradle gradle
RUN chmod +x gradlew && ./gradlew dependencies --no-daemon > /dev/null
COPY src src
RUN ./gradlew bootJar --no-daemon -x test

# 실행 단계: JRE만 담아 이미지를 작게 유지
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
# EC2 프리 티어(메모리 1GB)에서 MySQL과 같이 돌리므로 힙을 작게 잡음
ENV JAVA_OPTS="-Xms256m -Xmx384m -XX:+UseSerialGC"
ENV TZ=Asia/Seoul
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -Dspring.profiles.active=prod -jar app.jar"]
