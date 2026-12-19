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
    - generic [ref=f4e4]:
      - banner [ref=f4e5]:
        - button "Search AgroOS and open commands" [ref=f4e6]:
          - generic [ref=f4e10]: Search farms, crops, orders…
        - link "Open notifications" [ref=f4e12] [cursor=pointer]:
          - /url: /dashboard/news
      - main [ref=f4e17]:
        - generic [ref=f4e18]:
          - generic [ref=f4e19]:
            - paragraph [ref=f4e20]: Customer home
            - heading "Welcome back, Riya." [level=1] [ref=f4e21]
            - paragraph [ref=f4e22]: Shop nearby farms, follow orders, and book trusted agricultural services.
          - link "Shop farm products" [ref=f4e23] [cursor=pointer]:
            - /url: /dashboard/marketplace
        - region "Customer overview" [ref=f4e24]:
          - article [ref=f4e25]:
            - generic [ref=f4e26]: Active order
            - strong [ref=f4e27]: "1"
            - generic [ref=f4e28]: Delivery expected tomorrow
          - article [ref=f4e29]:
            - generic [ref=f4e30]: Subscriptions
            - strong [ref=f4e31]: "2"
            - generic [ref=f4e32]: Milk and weekly greens
          - article [ref=f4e33]:
            - generic [ref=f4e34]: Saved farms
            - strong [ref=f4e35]: "4"
            - generic [ref=f4e36]: Within your delivery area
          - article [ref=f4e37]:
            - generic [ref=f4e38]: Service bookings
            - strong [ref=f4e39]: "0"
            - generic [ref=f4e40]: Cold storage and soil testing
        - generic [ref=f4e41]:
          - article [ref=f4e42]:
            - generic [ref=f4e43]:
              - generic [ref=f4e44]:
                - paragraph [ref=f4e45]: Next delivery
                - heading "FarmFresh order AO-2409" [level=2] [ref=f4e46]
              - generic [ref=f4e47]: Packed
            - paragraph [ref=f4e48]: Free-range eggs and hydroponic greens are ready for dispatch from Pune.
            - link "Track order" [ref=f4e49] [cursor=pointer]:
              - /url: /dashboard/marketplace?view=orders
          - article [ref=f4e50]:
            - generic [ref=f4e52]:
              - paragraph [ref=f4e53]: Services
              - heading "Need storage or a soil test?" [level=2] [ref=f4e54]
            - paragraph [ref=f4e55]: Compare clearly labelled sandbox services before placing a request.
            - link "Browse services" [ref=f4e56] [cursor=pointer]:
              - /url: /dashboard/cold-chain
    - navigation "Mobile navigation" [ref=f4e57]:
      - link "Home" [ref=f4e58] [cursor=pointer]:
        - /url: /dashboard
      - link "Shop" [ref=f4e63] [cursor=pointer]:
        - /url: /dashboard/marketplace
      - link "Orders" [ref=f4e68] [cursor=pointer]:
        - /url: /dashboard/marketplace?view=orders
      - link "Services" [ref=f4e74] [cursor=pointer]:
        - /url: /dashboard/cold-chain
      - button "More" [ref=f4e79] [cursor=pointer]
  - button "Open Next.js Dev Tools" [ref=f4e87] [cursor=pointer]
  - alert [ref=f4e91]
```