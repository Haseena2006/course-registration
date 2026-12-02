
# Stage 1: Build React frontend
FROM node:20-alpine AS frontend-build

WORKDIR /frontend

COPY course-frontend/package*.json ./
RUN npm ci

COPY course-frontend/ ./
RUN npm run build

# Stage 2: Build Spring Boot backend with React files
FROM maven:3.9.9-eclipse-temurin-17 AS backend-build

WORKDIR /app

COPY backend/pom.xml ./pom.xml
COPY backend/src ./src

# Copy React production files into Spring Boot static folder
COPY --from=frontend-build /frontend/dist ./src/main/resources/static

RUN mvn clean package -DskipTests

# Stage 3: Run application
FROM eclipse-temurin:17-jre

WORKDIR /app

COPY --from=backend-build /app/target/*.jar app.jar

EXPOSE 8080

CMD ["sh", "-c", "java -Dserver.port=${PORT:-8080} -jar app.jar"]
