# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: agroos.spec.ts >> customer login is isolated from administration
- Location: e2e\agroos.spec.ts:7:5

# Error details

```
Error: browserContext.close: spawn EPERM
```

# Page snapshot

```yaml
- generic [active] [ref=f4e1]:
  - generic [ref=f4e2]:
    - link "Skip to main content" [ref=f4e3] [cursor=pointer]:
      - /url: "#main-content"
    - complementary "Workspace navigation" [ref=f4e4]:
      - link "AgroOS home" [ref=f4e5] [cursor=pointer]:
        - /url: /dashboard
        - generic [ref=f4e10]:
          - text: AgroOS
          - generic [ref=f4e11]: Farm operations
      - link "Change workspace. AgroOS customer, Services near you" [ref=f4e12] [cursor=pointer]:
        - /url: /dashboard/farms
        - generic [aria-hidden] [ref=f4e13]: SN
        - generic [ref=f4e14]:
          - generic [ref=f4e15]: AgroOS customer
          - strong [ref=f4e16]: Services near you
      - navigation "Customer navigation" [ref=f4e19]:
        - generic [ref=f4e20]:
          - paragraph [ref=f4e21]: My AgroOS
          - link "Home" [ref=f4e22] [cursor=pointer]:
            - /url: /dashboard
          - link "Shop" [ref=f4e27] [cursor=pointer]:
            - /url: /dashboard/marketplace
          - link "Orders" [ref=f4e32] [cursor=pointer]:
            - /url: /dashboard/marketplace?view=orders
          - link "Services" [ref=f4e38] [cursor=pointer]:
            - /url: /dashboard/cold-chain
          - link "Notifications" [ref=f4e43] [cursor=pointer]:
            - /url: /dashboard/news
          - link "Account" [ref=f4e48] [cursor=pointer]:
            - /url: /dashboard/settings
      - generic [ref=f4e53]:
        - generic [aria-hidden] [ref=f4e54]: RK
        - generic [ref=f4e55]:
          - strong [ref=f4e56]: Riya Kapoor
          - text: Customer
        - button "Sign out" [ref=f4e58] [cursor=pointer]
    - generic [ref=f4e62]:
      - banner [ref=f4e63]:
        - button "Search AgroOS and open commands" [ref=f4e64]:
          - generic [ref=f4e68]: Search farms, crops, orders…
          - generic [aria-hidden] [ref=f4e69]: ⌘ K
        - generic [ref=f4e70]:
          - generic [ref=f4e71]: Workspace online
          - link "Open notifications" [ref=f4e73] [cursor=pointer]:
            - /url: /dashboard/news
      - main [ref=f4e78]:
        - generic [ref=f4e79]:
          - generic [ref=f4e80]:
            - paragraph [ref=f4e81]: Customer home
            - heading "Welcome back, Riya." [level=1] [ref=f4e82]
            - paragraph [ref=f4e83]: Shop nearby farms, follow orders, and book trusted agricultural services.
          - link "Shop farm products" [ref=f4e84] [cursor=pointer]:
            - /url: /dashboard/marketplace
        - region "Customer overview" [ref=f4e85]:
          - article [ref=f4e86]:
            - generic [ref=f4e87]: Active order
            - strong [ref=f4e88]: "1"
            - generic [ref=f4e89]: Delivery expected tomorrow
          - article [ref=f4e90]:
            - generic [ref=f4e91]: Subscriptions
            - strong [ref=f4e92]: "2"
            - generic [ref=f4e93]: Milk and weekly greens
          - article [ref=f4e94]:
            - generic [ref=f4e95]: Saved farms
            - strong [ref=f4e96]: "4"
            - generic [ref=f4e97]: Within your delivery area
          - article [ref=f4e98]:
            - generic [ref=f4e99]: Service bookings
            - strong [ref=f4e100]: "0"
            - generic [ref=f4e101]: Cold storage and soil testing
        - generic [ref=f4e102]:
          - article [ref=f4e103]:
            - generic [ref=f4e104]:
              - generic [ref=f4e105]:
                - paragraph [ref=f4e106]: Next delivery
                - heading "FarmFresh order AO-2409" [level=2] [ref=f4e107]
              - generic [ref=f4e108]: Packed
            - paragraph [ref=f4e109]: Free-range eggs and hydroponic greens are ready for dispatch from Pune.
            - link "Track order" [ref=f4e110] [cursor=pointer]:
              - /url: /dashboard/marketplace?view=orders
          - article [ref=f4e111]:
            - generic [ref=f4e113]:
              - paragraph [ref=f4e114]: Services
              - heading "Need storage or a soil test?" [level=2] [ref=f4e115]
            - paragraph [ref=f4e116]: Compare clearly labelled sandbox services before placing a request.
            - link "Browse services" [ref=f4e117] [cursor=pointer]:
              - /url: /dashboard/cold-chain
  - button "Open Next.js Dev Tools" [ref=f4e123] [cursor=pointer]
  - alert [ref=f4e127]
```