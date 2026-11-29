# EXPERIMENT 3 LAB REPORT: REST CRUD, DYNAMIC ATTRIBUTES & 5-POINT ALTERATIONS STUDIO

**Course:** Backend Programming  
**Student Name:** Manush Dip Budhathoki  
**University Seat Number (USN):** 24BTRCN097  
**System Title:** Dining Hall CAD Workstation & Customer Reservation Alterations System  
**Date of Submission:** November 19, 2026  

---

## 1. Introduction

Experiment 3 expands upon the frontend CAD floor plan visualization established in Experiment 1 and the backend reservation synchronization introduced in Experiment 2. In this experiment, a complete Express.js REST CRUD engine was engineered to enable dynamic customer record alterations, five distinct categories of spatial and reservation modifications, and runtime schema alterations (adding and deleting custom attributes) without modifying or compromising baseline data from Experiment 2.

The core engineering objective was to construct an isolated, multi-tier JSON storage architecture where original baseline reservations from Experiment 2 (`Exp2/bookings.json`) remain strictly read-only, while all modifications, altered copies, and direct creations are stored in Experiment 3 (`Exp3/bookings.json`), with runtime custom properties maintained in a dedicated schema store (`Exp3/altered_bookings.json`).

---

## 2. Objectives

1. **Implement Complete REST CRUD Functionality:** Develop endpoints for creating new reservations, reading merged datasets, updating core spatial and guest parameters, and deleting records safely.
2. **Data Isolation & Read-Only Source Baseline:** Maintain `Exp2/bookings.json` as an immutable source baseline that is never overwritten by Experiment 3 operations.
3. **Five-Point Alteration Engine:** Support targeted atomic modifications across five core reservation parameters:
   - Category 1: Guest Contact (Phone Number)
   - Category 2: Customer Identity (Name)
   - Category 3: Event Schedule (Date and Day of Week)
   - Category 4: Spatial Allocation (Hall Width and Hall Length)
   - Category 5: Seating Density (Tables Count, Chairs Per Table, Total Capacity)
4. **Dynamic Properties & Schema Alteration:** Enable users and administrators to add, edit, and delete arbitrary custom columns (such as Address, Event Type, Decoration Palette, Catering Service, and VIP Instructions) either globally or per individual reservation.
5. **Revert on Deletion:** When an altered reservation originating from Experiment 2 is deleted in Experiment 3, the system cleanly reverts the record back to its pristine Experiment 2 baseline.
6. **Strict Architectural Aesthetic:** Preserve an anti-vibe-coding user interface with high-contrast CAD drafting rulers, precision dual grid canvas, and zero cosmetic distractions.

---

## 3. System Architecture & 3-Tier JSON Data Flow

The data architecture is structured across three segregated JSON data layers:

```
+-----------------------------------------------------------------------------+
|                      EXP 3 3-TIER JSON ARCHITECTURE                         |
+------------------------------------+----------------------------------------+
| Data Layer                         | Functional Role & Access Rules         |
+------------------------------------+----------------------------------------+
| 1. Exp2/bookings.json              | Read-Only Source Baseline              |
|                                    | Pristine historical reservation source |
|                                    | Never modified or overwritten by Exp 3 |
+------------------------------------+----------------------------------------+
| 2. Exp3/bookings.json              | Core Reservation Storage               |
|                                    | Holds newly created Exp 3 bookings &   |
|                                    | altered copies of Exp 2 reservations   |
+------------------------------------+----------------------------------------+
| 3. Exp3/altered_bookings.json      | Dynamic Schema Store                   |
|                                    | Holds custom dynamic properties &      |
|                                    | user-defined columns mapped to reqId   |
+------------------------------------+----------------------------------------+
```

### Merging Algorithm (`getAllMergedBookings`)

When client requests arrive for reservation data:
1. **Load Exp2 Baseline:** All baseline records are read from `Exp2/bookings.json`.
2. **Overlay Exp3 Alterations:** If a record with matching `reqId` exists in `Exp3/bookings.json`, the altered copy takes precedence and is flagged `isAltered: true`.
3. **Append Exp3 Creations:** Any records created directly in Experiment 3 are appended and flagged `isExp3Created: true`. Duplicate entries are strictly prevented.
4. **Merge Dynamic Properties:** Custom fields stored in `Exp3/altered_bookings.json` for the given `reqId` are attached into `booking.customProperties`.
5. **Auto-Calculate Total Chairs:** Total seating capacity is evaluated on the fly:
   $$\text{Total Chairs} = \text{Tables} \times \text{Chairs Per Table}$$

---

## 4. REST Endpoints Specification

| Method | Endpoint | Description | Request / Payload | Target Storage |
|---|---|---|---|---|
| `GET` | `/api/status` | System telemetry & storage statistics | None | System state |
| `GET` | `/api/exp2-bookings` | Baseline list of source reservations | None | `Exp2/bookings.json` |
| `GET` | `/api/bookings` | Merged list of all active reservations | `?onlyExp3=true` (optional) | Unified merged dataset |
| `GET` | `/api/bookings/:reqId` | Single reservation lookup by ID | URL parameter `reqId` | Merged dataset |
| `POST` | `/api/book` | Create new reservation directly in Exp 3 | JSON body (Name, Phone, Dimensions...) | `Exp3/bookings.json` |
| `PUT` | `/api/bookings/:reqId` | General record update (core & custom) | JSON body with updated fields | `Exp3/bookings.json` |
| `PATCH` | `/alter/:reqId` | Execute 5-point alteration patch | JSON body (Phone, Name, Date, Dim, Seats) | `Exp3/bookings.json` |
| `DELETE`| `/delete/:reqId` | Delete Exp 3 record or revert to Exp 2 | URL parameter `reqId` | `Exp3/bookings.json` |
| `POST` | `/alter/add-field` | Add custom column (Global or Single) | `{ target, reqId, fieldName, defaultValue }` | `Exp3/altered_bookings.json` |
| `POST` | `/alter/delete-field` | Remove custom column dynamically | `{ target, reqId, fieldName }` | `Exp3/altered_bookings.json` |
| `GET` | `/api/alter/fields` | List active dynamic columns & usage | None | `Exp3/altered_bookings.json` |

---

## 5. The Five-Point Alteration Engine

Experiment 3 provides a dedicated modal studio and API endpoint (`PATCH /alter/:reqId`) allowing precise modifications across five core architectural categories:

1. **Category 1 (Phone Number):** Validates and alters customer contact telephone with strict 10-digit numerical formatting.
2. **Category 2 (Customer Name):** Updates primary reservation identity (minimum 2 characters).
3. **Category 3 (Schedule - Date & Day):** Reschedules event to today or future date and re-computes corresponding day of the week.
4. **Category 4 (Dimensions - Width & Length):** Dynamically scales hall boundary on the drafting canvas and recomputes usable surface area ($m^2$).
5. **Category 5 (Seating Plan - Tables & Chairs):** Adjusts number of dining tables, chairs per table, and automatically recalculates total facility capacity.

Every alteration generates an audit entry in the customer's `alterationLog` recording the timestamp and specific human-readable differential descriptions (e.g., `Change 5 [Seating]: Altered capacity from [12 tables, 6 chairs/table] to [14 tables, 8 chairs/table, total: 112]`).

---

## 6. Dynamic Properties & Schema Alteration

Unlike rigid SQL or hardcoded NoSQL schemas, Experiment 3 introduces dynamic schema alteration:
- **Scope Options:** Operations can be targeted to `all` reservations (creating a global column) or `individual` reservations.
- **Protected Core Fields:** System fields (`reqId`, `name`, `phone`, `date`, `day`, `hallWidth`, `hallLength`, `tables`, `chairs`, `totalChairs`, `status`) are strictly protected from deletion.
- **Dynamic Field Display:** Any added property renders directly inside the form with live editing capabilities and appears as a technical badge on reservation cards in the right dock.

---

## 7. Verification & Audit Results

A test suite comprising 15 verification scenarios was executed:

```
[PASS] Scenario 1:  Create a new reservation in Exp3 (ReqId: REQ-1003, Total Chairs: 60)
[PASS] Scenario 2:  Retrieve all reservations (Count: 3, No duplicates)
[PASS] Scenario 3:  Retrieve one reservation by reqId (Found: REQ-1003, Event Type: Tech Keynote)
[PASS] Scenario 4:  Alter an existing Exp2 reservation (Altered REQ-1001, totalChairs: 112)
[PASS] Scenario 5:  Verify that Exp2 original data remains unchanged (Exp2 REQ-1001 name remains "Sarah Jenkins")
[PASS] Scenario 6:  Verify that Exp3 shows the altered version (Exp3 REQ-1001 name is "Sarah Jenkins-Smith")
[PASS] Scenario 7:  Add a custom property to one reservation (Catering Service: "White Glove Buffet")
[PASS] Scenario 8:  Add a custom property to all reservations (All 3 records received "Decoration Palette")
[PASS] Scenario 9:  Edit an existing custom property (Updated to "Minimalist Monochrome Titanium")
[PASS] Scenario 10: Delete a custom property (Property removed from all records in altered_bookings.json)
[PASS] Scenario 11: Delete an altered reservation reverts to Exp2 baseline (Reverted: true, Name back to "Sarah Jenkins")
[PASS] Scenario 12: Delete an Exp3-created reservation (REQ-1003 deleted, status 404)
[PASS] Scenario 13: Restart server and verify persistence (Disk records verified: Exp2=2, Exp3=0, Altered=1)
[PASS] Scenario 14: Verify that the layout visualization still works (Calculated 72 seats over 432 m2 area)
[PASS] Scenario 15: Verify all five alteration categories (All 5 changes applied in single PATCH; totalChairs: 60)
```

**Total Scenarios:** 15 | **Passed:** 15 | **Failed:** 0 (100% Success Rate)

---

## 8. Conclusion

Experiment 3 successfully implements an industrial-grade REST CRUD architecture for the Dining Hall CAD Studio. By segregating baseline data from altered copies and custom schema attributes, the system provides flexible dynamic property manipulation and historical parameter tracking while preserving baseline data integrity.
