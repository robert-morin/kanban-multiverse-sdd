FROM node:24-alpine AS build
WORKDIR /app

COPY frontend/typescript-react/package*.json ./
RUN npm install

COPY frontend/typescript-react/ ./
COPY frontend/shared /shared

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
COPY frontend/typescript-react/nginx.conf.template /etc/nginx/templates/default.conf.template

ENV BACKEND_URL=http://host.docker.internal:5000
ENV NGINX_ENVSUBST_VARS='$BACKEND_URL'

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
