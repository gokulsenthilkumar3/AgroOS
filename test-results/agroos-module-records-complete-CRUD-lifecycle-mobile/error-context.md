# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: agroos.spec.ts >> module records complete CRUD lifecycle
- Location: e2e\agroos.spec.ts:4:5

# Error details

```
Error: browserContext.close: spawn EPERM
```

# Page snapshot

```yaml
- generic [active] [ref=f2e1]:
  - generic [ref=f2e2]:
    - link "Skip to main content" [ref=f2e3] [cursor=pointer]:
      - /url: "#main-content"
    - generic [ref=f2e4]:
      - banner [ref=f2e5]:
        - button "Search AgroOS and open commands" [ref=f2e6]:
          - generic [ref=f2e10]: Search farms, crops, orders…
        - link "Open notifications" [ref=f2e12] [cursor=pointer]:
          - /url: /dashboard/news
      - main [ref=f2e17]:
        - link "All modules" [ref=f2e18] [cursor=pointer]:
          - /url: /dashboard/modules
        - generic [ref=f2e21]:
          - generic [ref=f2e22]:
            - paragraph [ref=f2e23]: HYPERLOCAL
            - heading "Weather & climate" [level=1] [ref=f2e24]
            - paragraph [ref=f2e25]: Forecasts and crop-specific warnings translated into clear farm actions.
          - link "Add record" [ref=f2e26] [cursor=pointer]:
            - /url: "#records"
        - generic [ref=f2e28]:
          - article [ref=f2e29]:
            - generic [ref=f2e30]: Now
            - strong [ref=f2e31]: 27°C
            - generic [ref=f2e32]: Feels like 29°
          - article [ref=f2e33]:
            - generic [ref=f2e34]: Rain chance
            - strong [ref=f2e35]: 68%
            - generic [ref=f2e36]: After 16:00
          - article [ref=f2e37]:
            - generic [ref=f2e38]: Spray window
            - strong [ref=f2e39]: 2 hr
            - generic [ref=f2e40]: Before noon
        - generic [ref=f2e42]:
          - generic [ref=f2e43]:
            - generic [ref=f2e44]:
              - paragraph [ref=f2e45]: LIVE WORKSPACE
              - heading "Weather & climate records" [level=2] [ref=f2e46]
            - button "Add record" [ref=f2e47] [cursor=pointer]
          - paragraph [ref=f2e49]: Record archived.
          - generic [ref=f2e50]:
            - article [ref=f2e51]:
              - generic [ref=f2e52]: ACTIVE
              - generic [ref=f2e53]:
                - strong [ref=f2e54]: QA rain plan updated
                - generic [ref=f2e55]: Check rain window before irrigation.
              - button "Edit QA rain plan updated" [ref=f2e56] [cursor=pointer]
              - button "Archive QA rain plan updated" [ref=f2e60] [cursor=pointer]
            - article [ref=f2e64]:
              - generic [ref=f2e65]: COMPLETED
              - generic [ref=f2e66]:
                - strong [ref=f2e67]: Monsoon spray window — Block A
                - generic [ref=f2e68]: Inspect wind and rain risk before the 10:00 spray round.
              - button "Edit Monsoon spray window — Block A" [ref=f2e69] [cursor=pointer]
              - button "Archive Monsoon spray window — Block A" [ref=f2e73] [cursor=pointer]
        - generic [ref=f2e77]:
          - article [ref=f2e78]:
            - generic [ref=f2e80]:
              - paragraph [ref=f2e81]: CAPABILITIES
              - heading "Included workflows" [level=2] [ref=f2e82]
            - generic [ref=f2e83]:
              - generic [ref=f2e84]:
                - generic [ref=f2e88]:
                  - strong [ref=f2e89]: 14-day forecast
                  - generic [ref=f2e90]: Configured for this organisation
                - link "Open 14-day forecast" [ref=f2e91] [cursor=pointer]:
                  - /url: "#records"
              - generic [ref=f2e95]:
                - generic [ref=f2e99]:
                  - strong [ref=f2e100]: Rain alerts
                  - generic [ref=f2e101]: Configured for this organisation
                - link "Open Rain alerts" [ref=f2e102] [cursor=pointer]:
                  - /url: "#records"
              - generic [ref=f2e106]:
                - generic [ref=f2e110]:
                  - strong [ref=f2e111]: Frost warning
                  - generic [ref=f2e112]: Configured for this organisation
                - link "Open Frost warning" [ref=f2e113] [cursor=pointer]:
                  - /url: "#records"
              - generic [ref=f2e117]:
                - generic [ref=f2e121]:
                  - strong [ref=f2e122]: Crop advisory
                  - generic [ref=f2e123]: Configured for this organisation
                - link "Open Crop advisory" [ref=f2e124] [cursor=pointer]:
                  - /url: "#records"
              - generic [ref=f2e128]:
                - generic [ref=f2e132]:
                  - strong [ref=f2e133]: Spray window
                  - generic [ref=f2e134]: Configured for this organisation
                - link "Open Spray window" [ref=f2e135] [cursor=pointer]:
                  - /url: "#records"
              - generic [ref=f2e139]:
                - generic [ref=f2e143]:
                  - strong [ref=f2e144]: Climate history
                  - generic [ref=f2e145]: Configured for this organisation
                - link "Open Climate history" [ref=f2e146] [cursor=pointer]:
                  - /url: "#records"
          - article [ref=f2e150]:
            - paragraph [ref=f2e151]: QUICK ACTIONS
            - heading "Move work forward" [level=2] [ref=f2e152]
            - link "View forecast" [ref=f2e153] [cursor=pointer]:
              - /url: "#records"
            - link "Set alert" [ref=f2e158] [cursor=pointer]:
              - /url: "#records"
            - link "Open crop advisory" [ref=f2e163] [cursor=pointer]:
              - /url: "#records"
            - generic [ref=f2e168]:
              - strong [ref=f2e169]: Shared context
              - paragraph [ref=f2e170]: Actions inherit your active organisation, farm, role and audit policy.
    - navigation "Mobile navigation" [ref=f2e171]:
      - link "Today" [ref=f2e172] [cursor=pointer]:
        - /url: /dashboard
      - link "Farms" [ref=f2e177] [cursor=pointer]:
        - /url: /dashboard/farms
      - link "Products" [ref=f2e183] [cursor=pointer]:
        - /url: /dashboard/marketplace
      - link "Analytics" [ref=f2e188] [cursor=pointer]:
        - /url: /dashboard/analytics
      - button "More" [ref=f2e192] [cursor=pointer]
  - button "Open Next.js Dev Tools" [ref=f2e200] [cursor=pointer]
  - alert [ref=f2e204]
```