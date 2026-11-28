# Backend

The backend is a Java 17 and Spring Boot REST API.

## Run locally

From this directory, run:

```sh
mvn spring-boot:run
```

The health endpoint is available at [http://localhost:8080/api/health](http://localhost:8080/api/health) and returns:

```json
{"status":"UP"}
```
