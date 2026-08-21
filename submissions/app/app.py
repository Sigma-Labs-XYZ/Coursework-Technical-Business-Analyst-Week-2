"""
Legacy Trust Debt Collection Portal
Flask web application for debt collection management
"""

import json
import os
from datetime import datetime
from functools import wraps
from flask import Flask, render_template, request, session, redirect, url_for, flash

app = Flask(__name__)
app.secret_key = 'legacy-trust-secret-key-prototype'

# ============================================================================
# CONFIGURATION & DATA LOADING
# ============================================================================

CUSTOMERS_FILE = os.path.join(
    os.path.dirname(__file__), 'data', 'customers.json')


def load_customers():
    """Load customer data from JSON file."""
    try:
        with open(CUSTOMERS_FILE, 'r') as f:
            data = json.load(f)
            return data.get('customers', [])
    except FileNotFoundError:
        print(f"Error: {CUSTOMERS_FILE} not found")
        return []


def save_customers(customers):
    """Save customer data to JSON file."""
    try:
        data = {'customers': customers}
        with open(CUSTOMERS_FILE, 'w') as f:
            json.dump(data, f, indent=2)
    except IOError as e:
        print(f"Error saving customers: {e}")


def find_customer_by_email(email):
    """Find a customer by email address."""
    customers = load_customers()
    for customer in customers:
        if customer['email'].lower() == email.lower():
            return customer
    return None


def find_customer_by_id(customer_id):
    """Find a customer by ID."""
    customers = load_customers()
    for customer in customers:
        if customer['customer_id'] == customer_id:
            return customer
    return None

# ============================================================================
# DECORATORS
# ============================================================================


def login_required(f):
    """Decorator to require login for protected routes."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'customer_id' not in session:
            flash('Please log in first', 'error')
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function


def verified_required(f):
    """Decorator to require 2FA verification."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'verified' not in session or not session.get('verified'):
            flash('Please complete verification', 'error')
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function

# ============================================================================
# ROUTES
# ============================================================================


@app.route('/')
def index():
    """Redirect to login if not authenticated."""
    if 'customer_id' in session and session.get('verified'):
        return redirect(url_for('account_summary'))
    return redirect(url_for('login'))


@app.route('/login', methods=['GET', 'POST'])
def login():
    """Login screen - email and password."""
    if request.method == 'POST':
        email = request.form.get('email', '').strip()
        password = request.form.get('password', '')

        # Validate inputs
        if not email or not password:
            flash('Email and password are required', 'error')
            return render_template('login.html')

        # Find customer
        customer = find_customer_by_email(email)
        if not customer:
            flash('Invalid email or password', 'error')
            return render_template('login.html')

        # Check if account is locked
        if customer.get('account_locked', False):
            flash('For security reasons, your account has been locked out. An agent will contact you soon.', 'error')
            return render_template('login.html')

        # Check password (mock authentication - no hashing for prototype)
        if customer['password'] != password:
            # Track failed login attempts
            customers = load_customers()
            for cust in customers:
                if cust['customer_id'] == customer['customer_id']:
                    cust['failed_login_attempts'] = cust.get(
                        'failed_login_attempts', 0) + 1
                    # Lock account after 3 failed attempts
                    if cust['failed_login_attempts'] >= 3:
                        cust['account_locked'] = True
                        save_customers(customers)
                        flash(
                            'For security reasons, your account has been locked out. An agent will contact you soon.', 'error')
                        return render_template('login.html')
                    break
            save_customers(customers)
            flash('Invalid email or password', 'error')
            return render_template('login.html')

        # Reset failed login attempts on successful login
        customers = load_customers()
        for cust in customers:
            if cust['customer_id'] == customer['customer_id']:
                cust['failed_login_attempts'] = 0
                break
        save_customers(customers)

        # Store in session and redirect to verification
        session['customer_id'] = customer['customer_id']
        session['customer_name'] = customer['name']
        session['customer_email'] = customer['email']
        session.modified = True

        flash(
            f'Welcome {customer["name"]}! Please complete verification.', 'info')
        return redirect(url_for('verify'))

    return render_template('login.html')


@app.route('/recovery', methods=['GET'])
def recovery():
    """Account recovery page - static confirmation."""
    return render_template('recovery.html')


@app.route('/verify', methods=['GET', 'POST'])
def verify():
    """2-step verification screen."""
    if 'customer_id' not in session:
        flash('Please log in first', 'error')
        return redirect(url_for('login'))

    if request.method == 'POST':
        code = request.form.get('code', '').strip()

        # Validate code (always "1111" for prototype)
        if code != '1111':
            flash('Invalid verification code. Please try again.', 'error')
            return render_template('verification.html')

        # Mark as verified
        session['verified'] = True
        session.modified = True

        flash('Verification successful!', 'success')
        return redirect(url_for('promise_to_pay'))

    return render_template('verification.html')


@app.route('/promise_to_pay', methods=['GET'])
@login_required
@verified_required
def promise_to_pay():
    """Promise-to-pay notification screen."""
    return render_template('promise_to_pay.html')


@app.route('/payment_plan', methods=['GET', 'POST'])
@login_required
@verified_required
def payment_plan():
    """Payment plan setup screen."""
    customer = find_customer_by_id(session.get('customer_id'))
    if not customer:
        flash('Customer not found', 'error')
        return redirect(url_for('login'))

    if request.method == 'POST':
        # Get form data
        payment_amount = request.form.get('payment_amount', '').strip()
        payment_schedule = request.form.get('payment_schedule', '').strip()
        payment_method = request.form.get('payment_method', '').strip()
        card_number = request.form.get('card_number', '').strip()
        postcode = request.form.get('postcode', '').strip()
        cvv = request.form.get('cvv', '').strip()

        # Validate inputs
        if not all([payment_amount, payment_schedule, payment_method, card_number, postcode, cvv]):
            flash('All fields are required', 'error')
            return render_template(
                'payment_plan.html',
                balance=f"{customer['total_balance']:.2f}",
                minimum_payment=f"{customer['minimum_payment']:.2f}"
            )

        try:
            payment_amount_float = float(payment_amount)
            minimum = float(customer['minimum_payment'])
            if payment_amount_float < minimum:
                flash('Payment plan not valid, please try again', 'error')
                return render_template(
                    'payment_plan.html',
                    balance=f"{customer['total_balance']:.2f}",
                    minimum_payment=f"{customer['minimum_payment']:.2f}"
                )
        except ValueError:
            flash('Invalid payment amount', 'error')
            return render_template(
                'payment_plan.html',
                balance=f"{customer['total_balance']:.2f}",
                minimum_payment=f"{customer['minimum_payment']:.2f}"
            )

        # Store payment plan in session
        card_last_four = card_number[-4:] if len(card_number) >= 4 else "****"
        session['payment_plan'] = {
            'amount': payment_amount,
            'schedule': payment_schedule,
            'method': payment_method,
            'card_last_four': card_last_four
        }
        session.modified = True

        # Update customer record with payment plan
        customers = load_customers()
        for cust in customers:
            if cust['customer_id'] == session.get('customer_id'):
                cust['payment_plan'] = {
                    'amount': payment_amount,
                    'schedule': payment_schedule,
                    'method': payment_method,
                    'established': datetime.now().isoformat()
                }
                cust['payment_method'] = payment_method
                break
        save_customers(customers)

        flash('Payment plan confirmed successfully!', 'success')
        return redirect(url_for('account_summary'))

    # GET request - show payment plan form with customer info
    return render_template(
        'payment_plan.html',
        balance=f"{customer['total_balance']:.2f}",
        minimum_payment=f"{customer['minimum_payment']:.2f}"
    )


@app.route('/account_summary', methods=['GET'])
@login_required
@verified_required
def account_summary():
    """Account summary screen - displays customer info and payment plan."""
    customer = find_customer_by_id(session.get('customer_id'))
    if not customer:
        flash('Customer not found', 'error')
        return redirect(url_for('login'))

    # Get payment plan from session
    payment_plan = session.get('payment_plan', {})
    if not payment_plan:
        # Try to load from customer record
        if customer.get('payment_plan'):
            payment_plan = {
                'amount': customer['payment_plan'].get('amount', customer['minimum_payment']),
                'schedule': 'monthly',
                'method': customer.get('payment_method', 'N/A'),
                'card_last_four': '****'
            }

    return render_template(
        'account_summary.html',
        customer_name=customer['name'],
        total_balance=f"{customer['total_balance']:.2f}",
        minimum_payment=f"{customer['minimum_payment']:.2f}",
        next_due=customer['next_due'],
        interest_rate=customer['interest_rate'],
        payment_amount=payment_plan.get(
            'amount', f"{customer['minimum_payment']:.2f}"),
        payment_schedule=payment_plan.get('schedule', 'monthly'),
        payment_method=payment_plan.get('method', 'N/A'),
        card_last_four=payment_plan.get('card_last_four', '****')
    )


@app.route('/payment', methods=['GET', 'POST'])
@login_required
@verified_required
def payment():
    """Make a payment screen - displays saved card and allows payment amount entry."""
    customer = find_customer_by_id(session.get('customer_id'))
    if not customer:
        flash('Customer not found', 'error')
        return redirect(url_for('login'))

    if request.method == 'POST':
        payment_amount = request.form.get('payment_amount', '').strip()

        # Validate payment amount
        if not payment_amount:
            flash('Payment amount is required', 'error')
            return render_template(
                'payment.html',
                balance=f"{customer['total_balance']:.2f}",
                payment_method=session.get(
                    'payment_plan', {}).get('method', 'N/A'),
                card_last_four=session.get('payment_plan', {}).get(
                    'card_last_four', '****')
            )

        try:
            payment_amount_float = float(payment_amount)
            balance = float(customer['total_balance'])

            if payment_amount_float <= 0:
                flash('Payment amount must be greater than £0.00', 'error')
                return render_template(
                    'payment.html',
                    balance=f"{balance:.2f}",
                    payment_method=session.get(
                        'payment_plan', {}).get('method', 'N/A'),
                    card_last_four=session.get('payment_plan', {}).get(
                        'card_last_four', '****')
                )

            if payment_amount_float > balance:
                flash('Payment amount cannot exceed account balance', 'error')
                return render_template(
                    'payment.html',
                    balance=f"{balance:.2f}",
                    payment_method=session.get(
                        'payment_plan', {}).get('method', 'N/A'),
                    card_last_four=session.get('payment_plan', {}).get(
                        'card_last_four', '****')
                )
        except ValueError:
            flash('Invalid payment amount', 'error')
            return render_template(
                'payment.html',
                balance=f"{customer['total_balance']:.2f}",
                payment_method=session.get(
                    'payment_plan', {}).get('method', 'N/A'),
                card_last_four=session.get('payment_plan', {}).get(
                    'card_last_four', '****')
            )

        # Process payment (for prototype, just log it)
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        print(f"\n{'='*60}")
        print(f"PAYMENT PROCESSED - {timestamp}")
        print(f"{'='*60}")
        print(f"Customer: {customer['name']} (ID: {customer['customer_id']})")
        print(f"Email: {customer['email']}")
        print(f"Amount: £{payment_amount_float:.2f}")
        print(
            f"Payment Method: {session.get('payment_plan', {}).get('method', 'N/A')}")
        print(
            f"Card: •••• •••• •••• {session.get('payment_plan', {}).get('card_last_four', '****')}")
        print(f"{'='*60}\n")

        flash(
            f'Payment of £{payment_amount_float:.2f} processed successfully!', 'success')
        return redirect(url_for('account_summary'))

    # GET request - show payment form with saved card details
    return render_template(
        'payment.html',
        balance=f"{customer['total_balance']:.2f}",
        payment_method=session.get('payment_plan', {}).get('method', 'N/A'),
        card_last_four=session.get('payment_plan', {}).get(
            'card_last_four', '****')
    )


@app.route('/report_problem', methods=['GET', 'POST'])
@login_required
@verified_required
def report_problem():
    """Report a problem screen."""
    if request.method == 'POST':
        topic = request.form.get('topic', '').strip()
        message = request.form.get('message', '').strip()

        if not topic or not message:
            flash('Topic and message are required', 'error')
            return render_template('report_problem.html')

        # Log problem (for prototype, just print to console)
        customer = find_customer_by_id(session.get('customer_id'))
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        print(f"\n{'='*60}")
        print(f"PROBLEM REPORT - {timestamp}")
        print(f"{'='*60}")
        print(f"Customer: {customer['name']} (ID: {customer['customer_id']})")
        print(f"Email: {customer['email']}")
        print(f"Topic: {topic}")
        print(f"Message:\n{message}")
        print(f"{'='*60}\n")

        flash('Thank you for reporting this issue. We will review it shortly.', 'success')

        # Return to previous page or promise_to_pay
        return redirect(request.args.get('next', url_for('promise_to_pay')))

    # Determine where to return to
    next_page = request.args.get('next', url_for('promise_to_pay'))
    return render_template('report_problem.html', next_page=next_page)


@app.route('/logout', methods=['GET'])
def logout():
    """Logout and clear session."""
    session.clear()
    flash('You have been logged out.', 'info')
    return redirect(url_for('login'))

# ============================================================================
# ERROR HANDLERS
# ============================================================================


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    return '''
    <div style="text-align: center; padding: 50px;">
        <h1>Page Not Found</h1>
        <p>The page you're looking for doesn't exist.</p>
        <a href="/">Return to Home</a>
    </div>
    ''', 404


@app.errorhandler(500)
def server_error(error):
    """Handle 500 errors."""
    print(f"Server error: {error}")
    return '''
    <div style="text-align: center; padding: 50px;">
        <h1>Server Error</h1>
        <p>Something went wrong. Please try again later.</p>
        <a href="/">Return to Home</a>
    </div>
    ''', 500

# ============================================================================
# APP INITIALIZATION
# ============================================================================


if __name__ == '__main__':
    print("Starting Legacy Trust Portal...")
    print(f"Loading customers from: {CUSTOMERS_FILE}")
    customers = load_customers()
    print(f"Found {len(customers)} customer(s)")
    print("\nTest credentials:")
    for customer in customers:
        print(
            f"  Email: {customer['email']}, Password: {customer['password']}")
    print("\n2FA Verification Code: 1111")
    print("\nStarting Flask app on http://localhost:5001")
    app.run(debug=True, port=5001)
