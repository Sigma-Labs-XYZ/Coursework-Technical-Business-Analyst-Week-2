# Phase 1 Scope Template

Disciplined Smart-Recovery first release.

## Scope Table

| Capability | Include | Justification |
| Self-service payment arrangements | Yes | Ranked High value / Medium effort in the ROI model and directly supports JTBD-01 by allowing customers to select a repayment option they can commit to. Self-service will be limited to straightforward cases, with complex cases escalated to an agent. Automated eligibility is dependent on the portal having access to the required customer and account data at assessment time; if this is unavailable, manual agent review may be required. |
| Automated PTP tracking | Yes | Ranked Medium value / Medium effort and supports JTBD-06 by improving visibility and ownership of promised actions, reducing the risk of follow-ups being lost. It also meets Gareth's stated interest in PTP. From an ADKAR perspective, it needs to reduce rather than add to agents' administrative workload to avoid them reverting to spreadsheets or email. |
| Customer account & balance viewing | Yes | Although ranked Low value, it is also Low effort and directly supports JTBD-01 by giving customers clear information about what they owe before taking action. Providing simple, accessible information also helps address the ADKAR risk that customers may struggle to use a confusing portal. |
| Data capture and auditing | Yes | Required by Daniel from the start and supports JTBD-07's need for a complete and traceable case history. Building this into Phase 1 ensures portal activity can be recorded and audited rather than adding these controls retrospectively. |
| Automated payment reminders | No | Ranked Low value / Low effort and supports JTBD-06, but the limited value does not justify expanding the initial feature set. PTP tracking already addresses the higher-priority need for improved follow-up visibility, so automated reminders can be considered in a later phase. |
| Customer contact detail updates | No | Although Low effort, it was also assessed as Low value and has no strong direct link to a priority JTBD. Adding another customer-facing journey would broaden Phase 1 without addressing one of the strongest identified needs, so it can be considered in a later phase. |
| Online payments | No | The ROI model could not yet confirm its value (TBC) and gave it Low confidence / Medium effort. While it could support JTBD-01 by allowing customers to act on their debt, the weak value evidence does not currently justify the additional Phase 1 complexity. |

## In scope

- Self-service payment arrangements for eligible, straightforward cases
- Automated promise-to-pay (PTP) tracking
- Customer account and balance viewing
- Data capture and auditing of Phase 1 portal activity
- Escalation to an agent for cases that are not eligible for self-service

## Out of scope

- Automated payment reminders
- Customer contact detail updates
- Online payments
- Automated handling of specialist or high-risk cases

## Assumptions

- The portal can access the customer and account data required to assess eligibility for self-service payment arrangements.
- Clear eligibility rules for straightforward payment arrangements can be agreed for Phase 1.
- Customers who are not eligible for self-service can be handed over to an agent for further support.
- Customers can continue to use the existing payment process when online payments are not available through the Phase 1 portal.

## Dependencies and constraints

- Availability of the required customer and account data from the legacy collections system.
- Legacy-system integration requirements for PTP tracking and other portal activity need to be confirmed.
- Self-service payment arrangements are limited to straightforward cases that meet agreed eligibility criteria.
- Cases involving vulnerability, previous broken arrangements, legal/default activity, multiple delinquent products or arrangements outside standard limits require agent involvement.

## Why this scope is credible

The Phase 1 scope prioritises the opportunities with the strongest combination of value, user need and delivery feasibility. Self-service payment arrangements were ranked High value / Medium effort and directly support JTBD-01 by allowing customers to select a repayment option they can commit to. Automated PTP tracking was ranked Medium value / Medium effort and supports JTBD-06 by improving ownership and visibility of promised actions. Customer account and balance viewing provides a relatively low-effort way of giving customers the information they need before taking action. Data capture and auditing are also included from the start to meet Daniel's requirement for traceable portal activity.

The scope remains deliberately limited to keep Phase 1 buildable and manage adoption risk. Lower-value or less certain capabilities such as automated reminders, contact-detail updates and online payments have been deferred. Self-service is also limited to straightforward eligible cases, with cases requiring negotiation or specialist judgement remaining agent-led. This reduces the risk of an overly complex portal frustrating customers or agents bypassing the system, while still allowing Phase 1 to address the highest-priority problems identified during discovery.
