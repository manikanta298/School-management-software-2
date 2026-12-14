FROM node:24-alpine AS development
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 5173
CMD ["npm","run","dev"]
FROM development AS build
RUN npm run build
FROM nginx:1.28-alpine AS production
COPY nginx.conf /etc/nginx/templates/default.conf.template
ENV BACKEND_UPSTREAM=http://backend:4000
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
