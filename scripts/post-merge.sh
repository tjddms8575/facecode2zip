#!/bin/bash
set -e

# Install root dependencies (concurrently 등)
npm install --prefix . 2>&1

# Install server dependencies
npm install --prefix server 2>&1

# Install client dependencies
npm install --prefix client 2>&1
