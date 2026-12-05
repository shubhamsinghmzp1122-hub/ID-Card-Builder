# Smart School ID Card Management System

A multi-tenant, 3-level role-based web application for managing school ID cards—built with standalone HTML, CSS, and JavaScript. It supports dynamic per-school field configuration, live CR80 SVG ID card previews (Horizontal & Vertical), QR payload selection, and A4 print-ready sheets.

---

## System Architecture (3-Level Hierarchy)

1. **Owner Master Panel (`owner.html`)**
   - Creates, edits, blocks/unblocks, and deletes **Super Admins** (resellers/agents).
   - Views and directly controls **all schools** across every Super Admin (including block/unblock).
   - Accesses the **Students & Print Desk** with multi-level filters (Super Admin, School, Class, Print Status, Search).
   - Tracks `Pending` vs `Printed` card status in bulk.
   - Generates print-ready **A4 Print Preview Sheets** (CR80 standard size: `85.6mm × 54mm` horizontal / `54mm × 85.6mm` vertical) with automatic page breaks.

2. **Super Admin Panel (`super_admin.html`)**
   - Onboards new **Schools** with fixed details: School Name, Academic Session, Board/Affiliation, Address, Allowed Classes, Logo, and Principal Signature.
   - Configures school-specific **Dynamic ID Card Fields** (33 customizable options across Header, Student Basic, Parent/Contact, Health, Transport/Hostel, Official/Govt, and Back-Side Rules).
   - Selects exact fields to encode inside the **QR Code**.
   - Sets preferred card orientation (`Horizontal`, `Vertical`, or `Both`).
   - Generates school login credentials with 1-click copy for WhatsApp sharing, plus Edit/Block/Unblock controls.

3. **School Data Entry Panel (`school.html`)**
   - Loads locked school details, classes, logo, signature, and enabled fields directly from Super Admin settings.
   - Displays **only** the form fields enabled for that school (no accidental changes to school settings).
   - Automatically compresses uploaded student photos in-browser to save storage space.
   - Renders a **Live SVG ID Card Preview** (front & back side) while typing.
   - Includes student list with Search, Class, and Print Status filters, plus Edit, Delete, and individual Student Profile modal.

4. **Unified Login Portal (`index.html`)**
   - Single entry URL for all roles with automatic role detection (`Auto`, `School`, `Super Admin`, `Owner`).
   - Active session resume banner, Remember Email, Show/Hide Password, and blocked-account protection.
   - Built-in **Master Owner Setup** modal and **Quick Test (Dev Mode)** auto-fill bar.

---

## Project File Structure

```text
id-card-builder/
├── index.html          # Unified Login & Role Router
├── style.css           # Login portal styling
├── script.js           # Auth, session check, demo seeding & Master Owner setup
├── owner.html          # Owner Master Dashboard & A4 Print Desk
├── owner.css           # Owner UI & @media print A4 sheet rules
├── owner.js            # Super Admin/School control, filters & SVG print sheet builder
├── super_admin.html    # Super Admin School Onboarding & Field Configurator
├── super_admin.css     # Super Admin UI styling
├── super_admin.js      # School CRUD, dynamic field config & credential manager
├── school.html         # School Student Entry & Live SVG Preview
├── school.css          # School panel UI styling
├── school.js           # Locked config loader, photo compression & student CRUD
└── README.md           # Project documentation
