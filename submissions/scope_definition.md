# In scope and Justifications

## Stated on to-be workflow 1:

1. Promise-to-pay capture:
An automated system that creates a digital record in the system of customers who have agreed to a payment plan, reducing repetitive contact from agents who were unaware of unknown outcomes from promise-to-pay verbal agreements. Customers will also receive a confirmation email of the promise capture. 

2. Automated escalation system:
Once a delinquent account becomes high risk through a customer ignoring various contact points from the automated system, an agent will receive a notification to contact the customer. Customers will also be able to report unforeseen circumstances relating to their debt repayments or from account security breeches. A keyword capture system will be implemented to increase complex case visibility and inform the agents of what the specific case issue is.

3. Automated follow up update report:
It will create a logged outcome update in the new system, whether the customer has accepted a promise-to-pay capture or has neglected to do so within the expected timeframe. This will ensure agents have a clear outcome record before contacting the customer.

## Stated on to-be workflow 2:

4. Identification account verification:
It validates the account credentials from the user. If the details are validated, the account summary should be visible to the customer. Otherwise, if validation fails, a notification should be automated to the customer about fraudulent use of the account.

## Stated on to-be workflow 3:

5. Self-service Debt Repayment:
This will help customers repay their debts online. If the customer reports hardship that refrains them from paying their debts, the case will be escalated to an agent to deal with the complicated cases. The system will capture specific keywords in the report to guide the specific outcome to the agent.

## Stated on both to-be workflow 2 and 3:
6. Recorded Audit Trailing:
Automated records of any activity in a debtor's account, such as a setting up for a payment plan, a promise-to-pay confirmation or a completed payment transaction. It records the specific action and timestamp. It will act as a digital paper trail, allowing auditors and administrators to trace a process from its origin to its final state.


## Out of scope and Justifications

1. Cross-channel Data Merging and Duplicate Elimination:
Cost of implementation and effort period are too extensive to be considered in the scope of phase 1.
However, I strongly suggest it as a Phase 2 candidate.

2. Major core-platform replacement:
It would require a large team logistics to implement such a large scale project, it would require positive evidence from past actionable system changes to justify the start of such a large scale project.

3. Hardship Assessment:
It would require a full business analysis and a project cooperation with the finance department since it requires regulatory and finance input beyond Phase 1 timeline; I recommend revisiting once core workflow is stable.

4. Advanced Analytics:
It risks to push the Phase 1 development into scope creep and can create delay on project timelines.

5. Escalating a high delinquent case into compliance:
Compliance and investigation of a delinquent case requires the involvement of the legal team and corrective action.

6. Complex case resolution:
Complex cases require a plan of action between team leaders and stakeholders and varies case by case.

7. Fraudulent account log-in investigation:
This would require an internal investigation on a possible system breech and invoke collaboration with external third parties on identity theft and the cyber security team. 

## Assumptions

1. The Legacy data should be accessible in order to load the account summary for each customer account for Phase 1 execution.

2. Customer contact details are accessible for automated email notifications.

3. A limited pilot group will be implemented for a phase rollout.

4. Agents will have complete access to the account details database and call outcome dashboard.

5. The team leaders email account will be connected with the system portal in order to receive escalation notifications.

5. Customers will have access to their account details if credentials are correct.

6. Customer reports will be automatically saved in the database system.


## Dependencies and constraints

1. Availability to Legacy system's data. 

2. Agent adhere to the new automated workflow changes.

3. Customers possess customer accounts within Legacy's payment portal.

4. Agents must accept and align their workflow along with the new updated system.

## User Stories Prioritization

When developing the user stories for the prototype backlog, the foundational components were prioritized first, specifically account access/verification and account security (US-01 TO US-03). These are crucial components to develop a minimum viable product before considering the development of payment features within the portal. 

Secondly, the development of the promise-to-pay capture and self-service payments due to having the largest impact of the debt collections service, bridging the gap between missed promise-to-pay agreements and missed payments (US-04, US-05). An escalation notification of failed promise-to-pay agreements will be implemented to create higher visibility to agent and avoid debt collection neglect.

The third implementation strategy would be to create a fraudulent login report feature, where agents can be notified of exceeded login attempts, or whether a customer want to notify an agent that their account may be compromised (US-8, US-9).

As in mid-priority development, the development of a personalized payment plan that the customer can customize (within the minimum payment threshold) or even just perform a one-off payment, allowing them to clear their debts quicker (US-10). These components are important however chronologically cannot be the primary focus.

Lastly, a promise-to-pay email confirmation sent to the customer so they can be aware of their payment plan agreements and remove the need for repetitive contacts with agents. Recorded payment updates for consistent audit trailing for clearer case reviewing(US-11 to US-15). These components are important however chronologically cannot be the primary focus.

The lowest priority implementation would be a customer reporting system where customer's can notify the debts collections team of any case complexity they may be experiencing such as hardship or account summary/ payment record inconsistencies (US-16, US-17). These components are not considered Business critical for an MVP but would assist in reducing wasted time by agents, and the number of contact journeys between agents and customers.