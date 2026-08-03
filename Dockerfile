# Stap 1: Bouw de PWA met Node
FROM node:26-alpine AS build
WORKDIR /app

# Kopieer package bestanden en installeer via de lockfile
COPY package*.json ./
RUN npm ci

# Kopieer de rest van de code en bouw de PWA
COPY . .
RUN npm run build

# Stap 2: Serveer de statische bestanden met Caddy
FROM caddy:alpine
# Vite levert de build op in de map 'dist'
COPY --from=build /app/dist /usr/share/caddy
EXPOSE 80