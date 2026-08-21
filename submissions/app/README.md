# Legacy Trust Debt Collection Portal

A prototype web application for Legacy Trust debt collection company. Customers can log in, complete 2-step verification, review promise-to-pay agreements, set up payment plans, and view their account summary.

## Features

- **Login Screen**: Email and password authentication
- **2-Step Verification**: 4-digit verification code (always `1111` for prototype)
- **Promise-to-Pay Notification**: Display debt agreement with confirm/report options
- **Payment Plan Setup**: Configure payment amount, schedule, and card details
- **Account Summary**: View account details and confirmed payment plan
- **Problem Reporting**: Report issues or concerns about payment arrangements

## Technology Stack

- **Backend**: Python Flask
- **Frontend**: HTML5 + Plain CSS with utility classes
- **Database**: JSON file (customers.json)
- **Authentication**: Mock/stub (no password hashing for prototype)

## Project Structure

```
app/
├── app.py                    # Flask application & routes
├── data/
│   └── customers.json        # Customer database (JSON)
├── templates/
│   ├── base.html             # Base layout template
│   ├── login.html            # Login screen
│   ├── recovery.html         # Account recovery confirmation
│   ├── verification.html     # 2-step verification
│   ├── promise_to_pay.html   # Promise-to-pay notification
│   ├── payment_plan.html     # Payment setup form
│   ├── payment.html          # Make a payment form
│   ├── account_summary.html  # Account summary display
│   └── report_problem.html   # Problem report form
└── static/
    └── style.css             # Global CSS (utilities + color scheme)
```

## Setup Instructions

### 1. Install Dependencies

```bash
pip install flask
```

### 2. Run the Application

```bash
cd app
python app.py
```

The application will start on `http://localhost:5000`

### 3. Test Credentials

Use any of these test customer accounts:

| Email | Password | Balance |
|-------|----------|---------|
| john.smith@email.com | password123 | £5,250.00 |
| sarah.jones@email.com | pass456 | £3,125.50 |
| michael.brown@email.com | secure789 | £8,900.00 |

**2-Step Verification Code**: Always `1111`

## User Flow

1. **Login** → Enter email and password
2. **Verification** → Enter 4-digit code (1111)
3. **Promise-to-Pay** → Review agreement, choose to proceed or report issue
4. **Payment Plan** → Set payment amount, schedule, and card details
5. **Account Summary** → View confirmed payment plan and account info
6. **Optional**: Report a problem from any screen

## Screen Details

### Login Screen (login.html)
- **User Story**: Pre-stage for US-01 (Verify customer identity)
- **Key Data Shown**: Email and password input fields
- **Validation Rules**: 
  - Email and password required (non-empty)
  - Email must match customer record (case-insensitive)
  - Password must match stored value (mock authentication)
- **Business Rule**: Failed login attempts display error but don't block retries
- **Next Step**: Redirect to 2-step verification (POST /verify)
- **Error Handling**: "Invalid email or password" message

### 2-Step Verification Screen (verification.html)
- **User Story**: **US-01** - Verify customer identity
- **Key Data Shown**: Verification code input (4 digits)
- **Validation Rules**:
  - Code must be exactly "1111" (prototype hardcoded)
  - Code field accepts only numeric input
  - Code must be 4 digits (maxlength="4")
- **Business Rule**: Block access to sensitive account details until verification succeeds
- **Next Step**: Redirect to Promise-to-Pay notification (GET /promise_to_pay)
- **Error Handling**: "Invalid verification code" message with retry option

### Promise-to-Pay Notification Screen (promise_to_pay.html)
- **User Story**: **US-05** - Capture promise to pay (initial agreement display)
- **Key Data Shown**: Promise-to-pay agreement text, customer acknowledgment checklist
- **Validation Rules**: No form submission; static agreement display only
- **Business Rule**: Customer must acknowledge commitment before setting up payment
- **Next Step**: 
  - Option A: "Select payment plan" → Redirect to Payment Plan form (GET /payment_plan)
  - Option B: "Report a problem" → Redirect to Problem Report form (GET /report_problem)
- **Customer Journey**: Shows intent to collect commitment; bifurcates between normal path and escalation path

### Payment Plan Setup Screen (payment_plan.html)
- **User Story**: **US-06** - Check payment-plan eligibility (form capture)
- **Key Data Shown**: 
  - Account balance and minimum payment (read-only)
  - Payment amount input
  - Payment schedule options (weekly/bi-weekly/monthly)
  - Payment method selection (VISA/Mastercard/AMEX)
  - Card details (card number, postcode, CVV)
- **Validation Rules**:
  - Payment amount ≥ minimum payment
  - All fields required (non-empty)
  - Card number, postcode, CVV must be provided
  - Payment amount must be valid decimal/numeric
- **Business Rule**: Payment amount cannot be less than customer's minimum payment
- **Next Step**: On success → Save to session & JSON file → Redirect to Account Summary (GET /account_summary)
- **Error Handling**: "All fields are required" or "Payment amount must be at least £X" messages

### Account Summary Screen (account_summary.html)
- **User Story**: **US-03** - Display overdue account summary
- **Key Data Shown**:
  - Customer name
  - Total balance
  - Minimum payment amount
  - Next payment due date
  - Interest rate (APR)
  - Confirmed payment plan details:
    - Monthly payment amount (from user input)
    - Payment schedule (from user selection)
    - Payment method (from user selection)
    - Card ending (last 4 digits for PCI compliance)
- **Validation Rules**: Read-only display; no form submission
- **Business Rule**: Show account status and confirmed plan details for customer reference
- **Next Step**:
  - Option A: "Report a problem" → Redirect to Problem Report (GET /report_problem)
  - Option B: "Make a payment" → Redirect to Payment screen (GET /payment)
- **Confirmation**: Success message confirms payment plan has been saved

### Make a Payment Screen (payment.html)
- **User Story**: Post-payment journey (customer service feature)
- **Key Data Shown**:
  - Saved payment method (card type, masked card number, last 4 digits)
  - Account balance (read-only)
  - Payment amount input field
  - Maximum payment amount (set to account balance)
- **Validation Rules**:
  - Payment amount required (non-empty)
  - Payment amount must be > £0.00
  - Payment amount cannot exceed account balance
  - Payment amount must be valid decimal/numeric
- **Business Rule**: Customer can only pay up to their current balance
- **Next Step**: On success → Log payment to console → Display success message → Redirect to Account Summary (GET /account_summary)
- **Confirmation**: Success message displays "Payment of £X.XX processed successfully!"
- **Error Handling**: "Payment amount must be greater than £0.00" or "Payment amount cannot exceed account balance"
- **Note**: Prototype does not actually charge card; payment is logged for demonstration

### Report Problem Screen (report_problem.html)
- **User Story**: **US-09** - Route unsupported cases to agent (exception handling)
- **Key Data Shown**: 
  - Topic input field
  - Message textarea field
  - Customer context (implicit: customer_id, name, email from session)
- **Validation Rules**:
  - Topic field required (non-empty)
  - Message field required (non-empty)
  - Both fields validate on submission
- **Business Rule**: Problems reported at any journey stage allow customer escalation to agent
- **Next Step**: On submit → Log to console/file → Redirect to previous page (via `next` parameter)
- **Escalation Path**: Problem record should include customer ID, name, email, timestamp, topic, message for agent review

## Color Scheme

- **Primary Red**: `#D32F2F` - Call-to-action buttons
- **Secondary Grey**: `#666666` - Secondary elements
- **Light Grey**: `#999999` and `#F5F5F5` - Backgrounds and text
- **Black**: `#000000` - Body text
- **White**: `#FFFFFF` - Main background

## CSS Architecture

The project uses **plain CSS with utility classes** for styling:
- **`globals.css`**: Contains utility classes, variables, and base styles
- **Template-specific styles**: Inline `<style>` tags in each template for unique layouts
- **Mobile-first design**: Base styles for mobile, media queries for tablet/desktop
- **No preprocessors**: Pure CSS for simplicity and compatibility

### Utility Classes

Common utilities available in `globals.css`:

```css
/* Spacing */
.m-1, .m-2, .m-3, .m-4       /* Margin utilities */
.p-1, .p-2, .p-3, .p-4       /* Padding utilities */

/* Flexbox */
.flex, .flex-col               /* Flex containers */
.gap-1, .gap-2, .gap-3        /* Gap between flex items */
.items-center, .justify-center /* Alignment */

/* Text */
.text-center, .text-primary   /* Text alignment & color */
.font-bold, .text-sm, .text-lg /* Font styles */

/* Buttons */
.btn, .btn-primary, .btn-outline /* Button variants */
.btn-full                      /* Full-width button */

/* Cards & Sections */
.card, .card-header, .card-body, .card-footer /* Card layout */

/* Alerts */
.alert, .alert-error, .alert-success /* Alert styles */
```

## Key Components

### Forms
- Email/password login
- Verification code input (masked)
- Payment plan configuration
- Problem reporting

### Display
- Customer account summary
- Payment plan details
- Account balance and payment obligations

### Navigation
- Semantic HTML5 navigation
- Clear button labeling
- Session-based access control

## Data Persistence

**Note**: This is a prototype with limited data persistence:

- Customer records are stored in `customers.json`
- Payment plans are saved to both session and the JSON file
- Problem reports are logged to console (no persistent storage)
- Changes persist across page navigation but reset on logout

To make payment plans persistent, payment data is saved to `customers.json` when confirmed.

## Error Handling

- Invalid credentials: Display error message, allow retry
- Invalid verification code: Display error, allow retry
- Form validation: Required fields, min/max values for payment amounts
- Missing customer: Redirect to login
- Unauthorized access: Redirect to login and show message

## Exception Paths

### Account Lockout (Security)
- **Trigger**: 3 failed login attempts on the same email address
- **Mechanism**: Failed password attempts increment counter in customers.json; after 3rd failure, `account_locked` flag set to true
- **Customer Experience**: 
  - Message displayed: "For security reasons, your account has been locked out. An agent will contact you soon."
  - Account locked flag checked before password validation on subsequent login attempts
  - Locked accounts cannot proceed to verification
- **Resolution**: Agent intervention required (out-of-band process)
- **Data Storage**: `failed_login_attempts` counter and `account_locked` boolean stored per customer

### Account Recovery (Forgotten Details)
- **Trigger**: Customer clicks "Forgot your details? Request recovery email" on login page
- **Route**: GET `/recovery` 
- **Template**: `recovery.html`
- **Customer Experience**: 
  - Confirmation page displays: "Recovery email sent. Please head to your email inbox and reset your account details."
  - Button: "Go back to the homepage" returns to login screen
  - Static page (no email actually sent in prototype)
- **Next Step**: Customer returns to login with reset credentials
- **Note**: This is a prototype feature; real implementation would send recovery email

### Invalid Payment Plan
- **Trigger**: Customer attempts to submit payment plan with amount below minimum payment
- **Route**: POST `/payment_plan`
- **Validation**: `payment_amount < customer['minimum_payment']`
- **Customer Experience**:
  - Error message displayed at top of page: "Payment plan not valid, please try again"
  - Form remains populated with entered data
  - Customer can modify amount and resubmit
- **Business Rule**: Minimum payment amount enforced to ensure viable payment arrangements

### Session Expiration & Unauthorized Access
- **Trigger**: Customer attempts to access protected routes without valid session or verification
- **Protected Routes**: `/promise_to_pay`, `/payment_plan`, `/account_summary`, `/report_problem`
- **Decorators**: `@login_required` (checks `customer_id` in session), `@verified_required` (checks `verified` flag)
- **Customer Experience**:
  - Flash message: "Please log in first" or "Please complete verification"
  - Redirect to login screen
- **Data Storage**: Session data (customer_id, verified, payment_plan) stored server-side in Flask session

### Missing Customer Record
- **Trigger**: Customer ID in session not found in customers.json
- **Routes Affected**: `/payment_plan`, `/account_summary`
- **Customer Experience**:
  - Flash message: "Customer not found"
  - Redirect to login screen
- **Likely Cause**: Data corruption or manual JSON editing

### Form Validation Errors
- **Login Form**: Email and password required (non-empty check)
- **Verification Form**: Code must be exactly "1111"
- **Payment Plan Form**: 
  - All fields required (payment_amount, payment_schedule, payment_method, card_number, postcode, cvv)
  - Payment amount must be valid decimal/numeric
  - Payment amount must be ≥ minimum payment
- **Report Problem Form**: Topic and message both required (non-empty)
- **Error Display**: Flash messages appear at top of page in red alert boxes

## Future Enhancements

- Real password hashing (bcrypt)
- Email validation and 2FA via real email
- Database (SQLite, PostgreSQL) instead of JSON
- Payment processing integration
- Email notifications
- Admin dashboard for reporting
- Mobile app version
- Responsive design optimization

## Notes

- This is a **prototype** for demonstration purposes
- No real payment processing occurs
- Passwords are stored in plain text (NOT recommended for production)
- Session data is not encrypted
- Report problem feature logs to console only

## Support

For issues or questions, contact the Legacy Trust development team.
