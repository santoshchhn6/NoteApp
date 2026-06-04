FROM node:20-alpine AS build
WORKDIR /app

# Copy package files first for better layer caching
COPY package.json package-lock.json ./
RUN npm install

# Copy source code
COPY . .

# Build the static assets
RUN npm run build

# Production image
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Optional: Add nginx config to proxy API calls if needed later
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

