# API Versioning Strategy

## Overview

API versioning ensures backward compatibility while allowing evolution of the API. DishDash uses URL-based versioning for clarity and ease of use.

## Versioning Approach

### URL-Based Versioning
```
/api/v1/users
/api/v2/users
```

**Advantages**:
- Clear and explicit
- Easy to understand
- Supports multiple versions simultaneously
- Simple routing

**Disadvantages**:
- URL changes with version
- More endpoints to maintain

## Version Format

### Semantic Versioning
- **Major Version (v1, v2)**: Breaking changes
- **Minor Version (v1.1)**: New features, backward compatible
- **Patch Version (v1.1.1)**: Bug fixes, backward compatible

### Version Numbering
- Start with `v1` for initial release
- Increment major version for breaking changes
- Use minor versions for additions (optional)

## Version Lifecycle

### 1. Active Version
- Current production version
- Fully supported
- Receives updates and bug fixes
- Example: `v1`

### 2. Deprecated Version
- Still functional but deprecated
- No new features
- Security fixes only
- 6 months deprecation period
- Example: `v1` (when `v2` is released)

### 3. Sunset Version
- Removed from production
- No longer accessible
- Migration required
- Example: `v0` (if existed)

## Breaking Changes

### What Constitutes Breaking Changes?

#### 1. Response Structure Changes
```javascript
// v1
{ "user": { "name": "John" } }

// v2 (Breaking)
{ "data": { "user": { "name": "John" } } }
```

#### 2. Required Field Addition
```javascript
// v1
POST /users
{ "email": "user@example.com" }

// v2 (Breaking - requires phone)
POST /users
{ "email": "user@example.com", "phone": "1234567890" }
```

#### 3. Endpoint Removal
```javascript
// v1
DELETE /users/:id/addresses/:addressId

// v2 (Removed)
// Endpoint no longer exists
```

#### 4. Parameter Changes
```javascript
// v1
GET /orders?status=pending

// v2 (Breaking - different values)
GET /orders?orderStatus=pending
```

### Non-Breaking Changes

#### 1. New Endpoints
```javascript
// v1
GET /users
GET /users/:id

// v2 (Non-breaking - new endpoint)
GET /users/:id/preferences
```

#### 2. Optional Field Addition
```javascript
// v1
{ "email": "user@example.com" }

// v2 (Non-breaking - optional field)
{ "email": "user@example.com", "phone": "1234567890" }
```

#### 3. New Response Fields
```javascript
// v1
{ "id": "123", "name": "John" }

// v2 (Non-breaking - additional field)
{ "id": "123", "name": "John", "createdAt": "2026-01-29" }
```

## Version Headers

### Request Headers
```http
GET /api/v1/users
X-API-Version: v1
Accept: application/json
```

### Response Headers
```http
HTTP/1.1 200 OK
Content-Type: application/json
X-API-Version: v1
X-Deprecated: false
```

## Deprecation Process

### 1. Announcement
- Document deprecation in API docs
- Set deprecation date (6 months)
- Notify API consumers
- Add deprecation headers

### 2. Deprecation Headers
```http
HTTP/1.1 200 OK
X-API-Version: v1
X-Deprecated: true
X-Sunset-Date: 2026-07-29
X-Migration-Guide: https://docs.dishdash.com/migration/v1-to-v2
```

### 3. Migration Support
- Provide migration guide
- Offer support during migration
- Maintain both versions during transition

### 4. Sunset
- Remove deprecated version
- Redirect to new version (if possible)
- Archive documentation

## Version Implementation

### Express.js Routing
```javascript
// routes/v1/users.js
router.get('/users', v1UserController.getUsers);

// routes/v2/users.js
router.get('/users', v2UserController.getUsers);

// app.js
app.use('/api/v1', v1Routes);
app.use('/api/v2', v2Routes);
```

### Version Detection
```javascript
const getApiVersion = (req) => {
  // Check URL path
  const version = req.path.match(/^\/api\/(v\d+)/)?.[1];
  if (version) return version;
  
  // Check header
  return req.headers['x-api-version'] || 'v1';
};
```

## Version Documentation

### API Documentation Structure
```
/docs/api/
  /v1/
    - overview.md
    - endpoints.md
    - examples.md
  /v2/
    - overview.md
    - endpoints.md
    - examples.md
    - migration-guide.md
```

### Changelog
```markdown
# API Changelog

## v2.0.0 (2026-07-29)
### Breaking Changes
- Changed response structure for orders endpoint
- Removed deprecated address endpoint
- Updated authentication flow

### New Features
- Added bulk operations endpoint
- Added filtering by multiple cuisines

## v1.1.0 (2026-04-15)
### New Features
- Added user preferences endpoint
- Added order cancellation reason

## v1.0.0 (2026-01-29)
### Initial Release
- User management
- Restaurant management
- Order processing
- Payment integration
```

## Migration Guide Template

```markdown
# Migration Guide: v1 to v2

## Overview
This guide helps migrate from API v1 to v2.

## Breaking Changes

### 1. Response Structure
**v1:**
```json
{ "user": { "name": "John" } }
```

**v2:**
```json
{ "data": { "user": { "name": "John" } } }
```

**Migration:**
Update response parsing to access `response.data.user`

### 2. Endpoint Changes
**v1:**
```
DELETE /users/:id/addresses/:addressId
```

**v2:**
```
DELETE /users/:id/addresses/:addressId
PATCH /users/:id/addresses/:addressId (new)
```

## Step-by-Step Migration

1. Update API base URL to `/api/v2`
2. Update response parsing
3. Update request parameters
4. Test all endpoints
5. Deploy updated client
```

## Best Practices

### 1. Version Early
- Start with versioning from day one
- Use `/api/v1` even for first version
- Easier to introduce v2 later

### 2. Maintain Compatibility
- Support multiple versions simultaneously
- Don't rush deprecation
- Give adequate notice

### 3. Clear Documentation
- Document all versions
- Provide migration guides
- Include examples

### 4. Version Testing
- Test all versions
- Regression testing
- Backward compatibility tests

### 5. Communication
- Announce version changes
- Notify API consumers
- Provide support channels

## Version Strategy Summary

1. **URL-Based**: `/api/v1`, `/api/v2`
2. **Semantic**: Major.Minor.Patch
3. **Lifecycle**: Active → Deprecated → Sunset
4. **Breaking Changes**: New major version
5. **Deprecation**: 6 months notice
6. **Documentation**: Comprehensive guides
7. **Testing**: All versions tested
8. **Communication**: Clear announcements
