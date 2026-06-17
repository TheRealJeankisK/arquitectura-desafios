# Use lightweight Node.js 18 Alpine image
FROM node:18-alpine

# Set working directory inside the container
WORKDIR /app

# Copy dependency manifests first (better layer caching)
COPY package*.json ./

# Install production dependencies only
RUN npm install --production

# Copy application source code
COPY . .

# Expose the API port
EXPOSE 3000

# Start the server
CMD ["npm", "start"]
