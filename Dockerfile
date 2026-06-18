# Stap 1: Bouw de PWA met Node
FROM node:26-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stap 2: Serveer de PWA met Caddy
FROM caddy:alpine
# Kopieer de gebouwde bestanden naar de standaard Caddy map
COPY --from=build /app/dist /usr/share/caddy
EXPOSE 80