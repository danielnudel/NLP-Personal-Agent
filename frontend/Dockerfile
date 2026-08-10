# Use a lightweight node base image
FROM node:20-alpine

# Set the working directory
WORKDIR /app

# Copy package config files
COPY package.json ./

# Install dependencies
RUN npm install

# Copy application files
COPY . .

# Expose port 8501
EXPOSE 8501

# Start the Vite development server on port 8501
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "8501"]
