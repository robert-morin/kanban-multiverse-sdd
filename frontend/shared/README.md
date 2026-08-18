# Shared frontend resources

This directory contains technology-neutral presentation assets and fixtures used by both frontend variants.

## Structure

- `styles/` contains shared CSS tokens, layout styles, and component-level visual conventions.
- `fixtures/` contains reusable test data derived from the canonical seed fixture.

## Usage

Each frontend implementation should import shared CSS resources and reuse the same terminology, sizes, and state colors wherever practical.
