FROM node:24-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

ARG VITE_BACKEND_BASE_URL=
ARG VITE_FRONTEND_NAME=React
ARG VITE_FRONTEND_FRAMEWORK_VERSION=19.x
ARG VITE_FRONTEND_APP_VERSION=1.0.0-preview
ARG VITE_PROXY_TARGET=http://127.0.0.1:5000

ENV VITE_BACKEND_BASE_URL=${VITE_BACKEND_BASE_URL} \
    VITE_FRONTEND_NAME=${VITE_FRONTEND_NAME} \
    VITE_FRONTEND_FRAMEWORK_VERSION=${VITE_FRONTEND_FRAMEWORK_VERSION} \
    VITE_FRONTEND_APP_VERSION=${VITE_FRONTEND_APP_VERSION} \
    VITE_PROXY_TARGET=${VITE_PROXY_TARGET}

RUN npm run build

FROM nginx:1.27-alpine
WORKDIR /usr/share/nginx/html

COPY --from=build /app/dist .

RUN printf '%s\n' \
  'server {' \
  '  listen 3000;' \
  '  server_name _;' \
  '  root /usr/share/nginx/html;' \
  '  index index.html;' \
  '  location / {' \
  '    try_files $uri $uri/ /index.html;' \
  '  }' \
  '}' > /etc/nginx/conf.d/default.conf

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
