# Changelog

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] - 2026-11-24

### Added

- Initial React frontend with device browsing, booking form, booking list and admin panel.
- Express REST API with devices, bookings, quote and health endpoints.
- SQLite schema with seeded devices and persisted bookings.
- Conflict detection using half-open intervals and cancelled-booking filtering.
- Pricing service with 10% (≥ 2h) and 20% (≥ 4h) discount tiers.
- Cancellation flow that releases a device for future bookings.
- Unit, integration and E2E tests plus coverage configuration.
- GitHub Actions workflow for tests and production build.
- Documentation set: SRS, SDD, OpenAPI, installation/user/developer guides, test plan and test cases.
- Documentation gap analysis adapted from the M1 planning document.
