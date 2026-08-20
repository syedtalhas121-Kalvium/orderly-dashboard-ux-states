# Orders Dashboard UX States

## Original implementation

The original `OrdersDashboard` component already called the mock orders API and tracked `loading`, `error`, and `orders` in React state. However, the `<tbody>` rendered a development placeholder containing raw JSON instead of communicating the request state to the user. The component also had unfinished `EmptyState` and `ErrorState` stubs, so users received no meaningful explanation while data was loading, when no orders existed, or when the service failed.

## What was missing and why it mattered

A blank table creates uncertainty for operations managers and warehouse staff: they cannot tell whether the dashboard is still working or whether they should refresh. A raw JSON dump exposes implementation details rather than helping a customer-service representative understand what to do next. A generic empty message fails to distinguish a normal zero-order scenario from a filtered result, while a generic error leaves users without a recovery path.

## Implemented changes

### Loading state

The table now shows six animated skeleton rows that mirror the seven-column order layout. A live status announcement explains that the latest orders are being loaded and explicitly asks users not to refresh. Summary cards also retain their layout with skeleton placeholders, reducing layout shift during the request.

### Success state

The success state renders a scannable order table with Order ID, customer, product, total amount, status, priority flag, and date. Statuses use color-coded pills with text labels, and priority orders are clearly marked. Summary metrics show total orders, total value excluding cancelled orders, and a status breakdown for Pending, Processing, Shipped, and Delivered orders. A status filter provides an additional way to inspect the pipeline without hiding the overall totals.

### Empty state

The empty state uses a dedicated inbox/filter icon, a clear heading, explanatory copy, and a recovery CTA. When there are no orders, it explains that orders will appear after they are created and offers a refresh action. When orders exist but the active status filter matches none, it explains that the result is filtered, reports the total order context, and provides a one-click Clear filter action. A documentation anchor explains how orders enter the dashboard.

### Error state

The error state keeps the dashboard context intact and classifies known error messages into user-facing guidance. The 503 response is presented as an unavailable orders service, network failures are presented as connectivity issues, session and permission failures receive their own messages, and unknown failures receive a specific order-data message rather than a vague shrug. The original technical detail remains visible for troubleshooting, and a Retry request button calls the same fetch path used by Refresh.

### Accessibility and resilience

The implementation uses semantic table headers, `scope="col"`, `role="status"` or `role="alert"` for asynchronous feedback, accessible labels for the status filter, visible keyboard focus styles, and a reduced-motion preference. The state branches are isolated into `LoadingState`, `OrderRow`, `EmptyState`, `ErrorState`, and summary-card components so each state can be modified and tested independently.

## Verification

The project was installed with `npm install` and verified with `npm run build`. The mock API was exercised in `success`, `empty`, and `error` modes. The loading skeleton was also visually inspected during the mock API delay. The final repository keeps `SIMULATE = 'success'` as the default so the dashboard opens to the complete success state.

## Deployment

Deployment URL: https://4173-iwepaq1d9onbbzf40l7nz-e0c9d40c.us3.manus.computer
