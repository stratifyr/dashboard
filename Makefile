.PHONY: dev build start lint verify format install clean

dev:
	npm run dev

build:
	npm run build

start:
	npm run start

lint:
	npm run lint

verify: format lint build

format:
	npm run format

install:
	npm ci

clean:
	rm -rf .next