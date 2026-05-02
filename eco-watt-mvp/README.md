# EcoWatt MVP (Umnyi Shchit)

## Zapusk

1. Ubedites, chto ustanovlen Docker i Docker Compose.
2. Iz kornevoy papki vypolnite:

```
docker compose up --build
```

## Servisy

- PostgreSQL
- FastAPI backend

## Porty

- PostgreSQL: 5432
- FastAPI: 8000

## Proverka

- http://localhost:8000
- http://localhost:8000/docs

## Kak zapustit demo

```
docker compose up --build
```

```
cd mobile
npm install
npx expo start
```

V Expo Go nuzhno ukazat IP kompyutera v mobile/src/api/client.ts vmesto localhost.
