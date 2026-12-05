---
title: "Aviation"
thesis: "Airline software is a real-time negotiation system built on top of a forty-year-old data model."
blurb: "Reservation, inventory, operations. Why none of them is as simple as it looks."
archived: true
order: 1
parts:
  - name: "Origins"
    blurb: "From a single seat on a 1925 mail plane to the 1978 deregulation: where today's data model came from."
  - name: "Revenue management"
    blurb: "The discipline born when the profit guarantee ended: restricted discounts, controlled overbooking, leg control to O&D."
  - name: "Distribution"
    blurb: "Moving the reservation screen onto the agent's desk: who writes the standards, who carries the messages, who settles the money."
  - name: "Retailing"
    blurb: "Who holds the value chain: agency economics, the commission cut, and NDC taking pricing power back."
  - name: "Fares and pricing"
    blurb: "Fare products and their classification, rule engines, itinerary pricing, private fares, prorate agreements and ancillaries."
  - name: "Forecasting"
    blurb: "Booking curves, untruncating censored demand, spill models and O&D-level forecasting."
  - name: "Inventory and availability"
    blurb: "Overbooking, nested classes, bid price controls, network optimisation, and whether the seat is really for sale."
  - name: "Offers and merchandising"
    blurb: "Segmentation, recommendation engines, bundling, dynamic pricing and the seat itself becoming a product."
  - name: "Operations"
    blurb: "Shopping traffic, screen display order, schedule planning and revenue management that survives disruption."
  - name: "AI and what comes next"
    blurb: "Automation, interpretability, digital identity, and the e-commerce giants moving into travel."
outline:
  - slug: mail-contracts-to-sabre
    title: "From mail contracts to SABRE"
    promise: "Why inventory and the passenger record were born apart, and why that split still costs us."
    part: "Origins"
  - slug: sabre-to-pss
    title: "From SABRE to PSS: why one architecture lived 60 years"
    promise: "Why the 1964 data model still sits inside today's PSS, and why standardisation was missed on the first try."
    part: "Origins"
  - slug: deregulation-1978
    title: "1978: when the profit guarantee ended, revenue management was born"
    promise: "Who decided fares, routes and inventory once the 55%-load, 12%-return guarantee was gone, and why revenue management became a survival skill."
    part: "Origins"
  - slug: yield-management-origins
    title: "Yield management: the early strategy and its business logic"
    promise: "How restricted discounts, controlled overbooking and Littlewood's rule converged in DINAMO in 1985, and the formula for staying profitable while selling cheap seats."
    part: "Revenue management"
  - slug: yield-management-peoplexpress
    title: "Yield management: competitive strategy and the PEOPLExpress case"
    promise: "Why a billion-dollar cost advantage was not enough; marginal traffic and inventory control in the losing side's own words."
    part: "Revenue management"
  - slug: revenue-management-operations
    title: "Revenue management and strategic operations: PEOPLExpress and American Airlines"
    promise: "From leg-based to O&D control, the 30/70 math of hub-and-spoke, a cost culture down to the olive and the paint, and AAdvantage as a data tool, all in one formula."
    part: "Revenue management"
  - slug: loyalty-and-gds
    title: "PEOPLExpress and the industry: loyalty programmes and distribution systems"
    promise: "Every mile redeemed displaces a paying passenger; the neutral shared system was tried five times and died five times; display order is a business rule."
    part: "Revenue management"
  - slug: crs-to-gds
    title: "Airline reservation and global distribution systems (GDS): strategic evolution and business logic"
    promise: "Why MAARS Plus failed, what the four rules of 1984 banned, what MIDT and BIDT are for, and how four systems became three giants."
    part: "Distribution"
  - slug: industry-standards
    title: "Aviation industry standards and governance: a strategic analysis"
    promise: "IATA and A4A write the rules, SITA and ARINC carry the messages, OAG and ATPCO distribute schedules and fares, BSP and the clearing houses move the money; the full-content clause and the merchant-of-record question."
    part: "Distribution"
  - slug: gds-ecosystem
    title: "GDS and the airline distribution ecosystem: strategy and business logic"
    promise: "The GDS's customers are four clusters; how the 1994 e-ticket, the 2004 DOT sunset and the OTAs' demand for a thousand bookless results broke the mainframe; look-to-book from 10:1 to 10,000:1."
    part: "Distribution"
  - slug: tpf-to-metasearch
    title: "Airline reservation systems and digital distribution channels: a strategic analysis"
    promise: "Assembly still beats at the heart of the system; the phased migration from TPF to open systems, and the shift of control from inventory to attention, from eAAsy Sabre through Priceline and Orbitz to Google Flights."
    part: "Distribution"
  - slug: travel-value-chain
    title: "The travel value chain and distribution channels: a strategic briefing"
    promise: "RM decides, the host CRS executes; showing the same inventory in four storefronts is as critical as the RM math. 2.5 bookings per ticket, agency incentives above 50%, and the pricing power NDC wants back."
    part: "Retailing"
  - slug: ndc-retailing
    title: "The travel distribution ecosystem and New Distribution Capability (NDC)"
    promise: "The agency's five revenue streams, the commission cut of 1995, GDS surcharges since 2015; NDC moves pricing power back to the airline, ONE Order collapses three records into one, and the four certification levels."
    part: "Retailing"
  - slug: ndc-at-scale
    title: "NDC@Scale: transformation and business logic in airline distribution"
    promise: "Pricing power brought the compute load with it: 675 million searches a day, the GDS's existential choice, the gap the aggregators opened, and normalisation replacing transparency."
    part: "Retailing"
  - slug: marketing-planning
    title: "Airline marketing planning: process and business logic"
    promise: "A planning loop that starts with the fleet decision five years out and runs to close-in re-fleeting three months before departure, the feedback between functions, and the blind spots of MIDT, IATA DDS and DB1B."
    part: "Operations"
  - slug: airline-planning-overview
    title: "Airline planning and revenue management: a strategic analysis"
    promise: "Five links from schedule to profit: capacity planning, elasticity-based segmentation, O&D inventory control, CRM data carried into the booking moment, channel cost, and the competitor question no algorithm can answer."
    part: "Revenue management"
  - slug: revenue-management-sun-tzu
    title: "Revenue management and competitive strategy in aviation: a business logic analysis through Sun Tzu's principles"
    promise: "Translated into airline business rules, Sun Tzu's principles turn revenue management from a pricing tool into a competitive weapon that targets market share and margin together and demands clear direction, knowledge of both the rival and oneself, and decision authority with limits drawn in advance."
    part: "Revenue management"
  - slug: pricing-and-yield
    title: "Airline pricing and yield management strategies: an analytical view"
    promise: "The shift in 1978 from fixed fares to answering competitors, why marginal cost makes pricing reactive, the logic of systemwide versus market-specific changes, and the cascade that spreads through ATPCO, which carries 87% of fare filings."
    part: "Fares and pricing"
  - slug: fare-products
    title: "Airline fare products and their business logic"
    promise: "How restricted, qualified and unqualified discounts differ, why revenue management breaks down once fences disappear, and how a fare is represented in the many-to-one mapping chain that narrows from fare basis code to booking class."
    part: "Fares and pricing"
  - slug: fare-product-classification
    title: "Classifying airline fare products: strategic analysis and business logic"
    promise: "The ATPCO categories (CAT 1, 15, 25, 35) that separate public, private and negotiated fares by who may sell and who may buy them, why a discounted corporate fare can cost more than a public one, and how the airline loses control of the final price when negotiated fares settle net through BSP."
    part: "Fares and pricing"
  - slug: fare-rules-and-channels
    title: "Airline distribution channels and fare rules: a strategic analysis"
    promise: "A ticket price sits where two layers meet: the full content agreement and its parity clause that constrain web fares, NDC making that agreement obsolete, ATPCO's 29 rule categories with the stopover threshold, and Fare by Rule cutting ADMs on corporate contracts."
    part: "Fares and pricing"
  - slug: fare-rules-journey-types
    title: "Airline fare rules and journey types: a strategic analysis"
    promise: "Which pricing logic back-to-back tickets, hidden cities and point-of-commencement arbitrage exploit, how revenue integrity software catches them, and how journey types such as one-way, circle trip, open jaw and round the world are modelled in the system."
    part: "Fares and pricing"
  - slug: route-pricing
    title: "Itinerary pricing in aviation: business logic analysis"
    promise: "How a journey is split into fare components and recombined into priceable units, the open jaw distance rule, IATA TC areas, and picking the cheapest valid solution with taxes included."
    part: "Fares and pricing"
  - slug: fare-structure-segmentation
    title: "Fare construction, segmentation and loyalty programs analysis"
    promise: "Fares built from gateway and add-on components, currencies reduced to a single unit via NUC, the number of price points bounded by inventory control, and the business logic behind stopover, open jaw and one-way redemption rules."
    part: "Fares and pricing"
  - slug: special-fares-elasticity
    title: "Special fares and price elasticity in aviation"
    promise: "The unrealized revenue a single price leaves on the table, private fares visible only to their target segment, the conditions behind bereavement and child fares, and price elasticity that falls as departure nears, along with how a competitor's fare moves your demand."
    part: "Fares and pricing"
  - slug: fare-management-planning
    title: "Fare management and planning strategies in aviation"
    promise: "How a single fare action is decided where the competitive landscape meets the market profile: responses that differ by competitor, price elasticity turning a discount into loss or gain, and the RASK goal split between volume and yield."
    part: "Fares and pricing"
  - slug: reactive-pricing
    title: "Reactive pricing process and strategic decision mechanisms"
    promise: "The five stages of responding to a competitor's fare move: detection down to rules and footnotes, impact analysis that weighs revenue dilution, when not matching is the right call, and the hard requirement to fit into the next fare distribution window."
    part: "Fares and pricing"
  - slug: proactive-pricing
    title: "Proactive pricing and fare rationalization: a strategic business logic analysis"
    promise: "Will explain the rules behind proactive pricing decisions and why an RM system stops protecting higher classes when fares do not sit in a clean booking-class hierarchy."
    part: "Fares and pricing"
  - slug: prorate-agreements
    title: "Revenue sharing in aviation: multilateral and special prorate agreements (MPA and SPA)"
    promise: "How a single ticket's revenue is split between two airlines: IATA's mileage- and cost-weighted default MPA, and the bilateral SPA that overrides it."
    part: "Fares and pricing"
  - slug: ancillaries
    title: "Airline ancillaries and their business logic"
    promise: "How services added back on top of a no-frills base fare split into EMDs and receipts, the move from flat fees to market-based pricing, carrying brands across channels with the ATPCO S-8 record, and total itinerary prices that change with loyalty status."
    part: "Fares and pricing"
  - slug: fare-structures-rm
    title: "Airline revenue management and fare structures"
    promise: "Which carrier and document fuel, channel and optional-service charges (YQ/YR, OB, OC) attach to, how unseen demand (spill) is estimated, and how recapture and upsell rates feed the inventory decision."
    part: "Fares and pricing"
  - slug: spill-model
    title: "The airline spill model and its business logic"
    promise: "How the demand a full flight cuts off is estimated, how six decisions from upgauging and cabin layout to corporate discounts and award tickets are priced from that one calculation, and why assuming an LFCF of 1.0 understates spill."
    part: "Forecasting"
  - slug: expected-spill-boeing
    title: "Expected spill and the Boeing spill model"
    promise: "Estimating the demand a closed flight never sees with the Boeing spill model: why demand variability doubles the loss at the same load factor and why the closing load factor pushes the tables up."
    part: "Forecasting"
  - slug: demand-forecast-spill
    title: "Aviation demand forecasting and spill models analysis"
    promise: "Explains how the passengers a full flight turns away are estimated, why the Boeing model's logit approximation overstates spill at high load factors, and how the Gamma model closes that gap."
    part: "Forecasting"
  - slug: spill-and-demand
    title: "Expected spill and demand analysis in revenue management"
    promise: "Shows how the passengers a full flight turns away are counted from the demand distribution, and why a single passenger's rejection probability always exceeds the flight's closing probability."
    part: "Forecasting"
  - slug: spill-calibration
    title: "Calibrating input parameters for airline spill models"
    promise: "How the two inputs of a spill model, the demand coefficient of variation (CV) and the load factor of closed flights (LFCF), are calibrated from which data and with which filter, and why a small drift multiplies the estimate at high load factors."
    part: "Forecasting"
  - slug: capacity-and-spill
    title: "Capacity management and spill (lost demand) analysis in aviation"
    promise: "The four assumptions behind estimating spill from the load factor of closed flights: Gamma versus Normal demand, a 96 rather than 100 percent LFCF, a CV that grows from 0.30 to 0.46 with scope, and an iterative calculation that converges on the observed load factor."
    part: "Forecasting"
  - slug: nominal-load-factor
    title: "Nominal load factor and spill analysis"
    promise: "Iterating back to the true demand a full aircraft hides, the three fates of a spilled passenger, how ignoring recapture inflates nominal demand, and why First Class demand is modeled with a negative exponential rather than a bell curve."
    part: "Forecasting"
  - slug: coxian-demand
    title: "High-variance demand and the two-stage Coxian distribution"
    promise: "Why first-class demand does not fit a negative exponential distribution, how the two-stage Coxian distribution opens up variance with a single transition probability, and how a 15-point difference in the load-factor-on-closed-flights (LFCF) assumption multiplies the spilled-passenger estimate."
    part: "Forecasting"
  - slug: coxian-spill
    title: "Measuring spill with the two-stage Cox distribution"
    promise: "Rebuilding the demand the sales system never sees from the mean and deviation of history via moment matching: the a = 0.1 constant and its bound, how flight closing rate, expected spill and spill rate come from the same tail area, and how those numbers feed equipment and inventory decisions."
    part: "Forecasting"
  - slug: industry-and-rm
    title: "The airline industry and revenue management: an analysis"
    promise: "Why an extra passenger is nearly free when 80-90 percent of costs are fixed, why willingness to pay rather than cost sets the fare, why inventory maximizes revenue rather than profit, and the leg, segment, O&D service and market layers revenue management works on."
    part: "Revenue management"
  - slug: rm-alternatives
    title: "Airline revenue management alternatives and business logic analysis"
    promise: "Explains the choice between leg-based and O&D inventory control, the data that feeds the RM engine, and why the two directions of forecast error do not cost the same."
    part: "Revenue management"
  - slug: revenue-improvement
    title: "Revenue improvement and forecast accuracy: demand forecasting in two-dimensional time"
    promise: "Why airline demand forecasting works in two-dimensional time (booking date and departure date), how unconstrained demand is rebuilt from observed sales and class open/close timestamps, how upsell and recapture enter the forecast, and how the forecast turns into leg/segment inventory decisions through total or remaining-demand formulations."
    part: "Forecasting"
  - slug: booking-profiles
    title: "Booking profiles and demand forecasting"
    promise: "How bookings leading up to departure become a profile through reading days, and why that profile misleads the forecast unless closed-for-sale periods are separated out."
    part: "Forecasting"
  - slug: booking-profiles-cancellations
    title: "Clustering booking profiles and analysing cancellation rates"
    promise: "Why a single flight's volatile booking profile is reduced to k-means standard profiles or hierarchical levels, why analysts trust the hierarchy, and why the cancellation rate profile, built as a share of bookings on hand, is the most stable input to overbooking."
    part: "Forecasting"
  - slug: demand-profiles-cleansing
    title: "Demand profiles and data cleansing in revenue management"
    promise: "Cleansing booking counts before they reach the forecast: the net demand profile that absorbs cancellations to stay monotonic and the PNR data it costs, the cancellation rate profile too volatile to drive decisions, and untruncating a closed class's censored data back to unconstrained demand with open/close indicators and the standard booking profile."
    part: "Forecasting"
  - slug: unconstrained-demand
    title: "Demand forecasting and unconstrained demand in revenue management"
    promise: "Recovering demand from closed booking periods with booking profiles and the EM algorithm, reducing it to net demand with cancellation and boarding rates, classifying holidays, and forecasting methods from time series to machine learning."
    part: "Forecasting"
  - slug: time-series-forecasting
    title: "Airline demand forecasting and time series analysis"
    promise: "How demand is forecast from history before a flight has bookings, from moving averages to Holt-Winters and its α, β, γ parameters."
    part: "Forecasting"
  - slug: forecasting-models
    title: "Forecasting models in revenue management and their business logic"
    promise: "Explains when the Kalman filter, ARMA/ARIMA and regression work on airline booking data, and which business rules model selection turns into."
    part: "Forecasting"
  - slug: booking-forecasting
    title: "Airline revenue management: booking forecasting and demand analysis"
    promise: "How time-series and booking-profile forecasts are blended by days to departure, how demand hidden by closed classes is recovered with EM, and why a simple average often beats sophisticated models."
    part: "Forecasting"
  - slug: od-forecasting-generations
    title: "O&D demand forecasting: first- and second-generation approaches"
    promise: "How the move from first-generation forecast enrichment, which splits segment forecasts by historical ticket flows, to direct O&D forecasting fed by daily PNR data changed the data, the latency and the role of choice models."
    part: "Forecasting"
  - slug: competitive-shopping-data
    title: "Competitive airline shopping data analysis"
    promise: "How shopping data, which records what was shown to the traveller and at what price, feeds demand forecasting, dynamic pricing, schedule profitability, display ranking and NDC comparison through the rejected options MIDT cannot see."
    part: "Forecasting"
  - slug: data-driven-decision-support
    title: "Data-driven business logic and decision support systems in aviation"
    promise: "How shopping data feeds five decision systems: override commission targets revised by demand signals, filtering out robotic shops, buy-or-wait advice that flips by channel, O&D demand forecasting moving from QSI to CCM, and inventory control that dilutes revenue when it ignores upsell."
    part: "Forecasting"
  - slug: consumer-choice-modeling
    title: "Airline revenue management and consumer choice modeling"
    promise: "Modeling demand as a choice rather than a number: designing bundles from revealed rather than stated preferences, the utility function and its β coefficients, MNL market share and the scale parameter, proportional re-attraction when a class closes, and why that assumption breaks when departure times are far apart."
    part: "Forecasting"
  - slug: itinerary-choice
    title: "Itinerary choice models and demand analysis"
    promise: "Explains where demand flows by utility when a flight is removed or fills up, and why the IIA assumption of multinomial logit gets that shift wrong."
    part: "Forecasting"
  - slug: must-forecast
    title: "O&D forecasting and the must-forecast list"
    promise: "Why forecasting only the markets that carry most of the demand, and treating the rest as a pseudo-local residual on each leg, gives the network optimizer more consistent input than forecasting every O&D."
    part: "Forecasting"
  - slug: overbooking-strategies
    title: "Overbooking strategies and operational analysis in aviation and hospitality"
    promise: "Explains the balance between the cost of an empty seat and the cost of denying boarding, the quality-of-service constraints (premium cabins, EU 261) that pull that balance below the optimum, and why the same logic works differently in hotels."
    part: "Inventory and availability"
  - slug: show-rate-forecasting
    title: "Show-rate forecasting and overbooking strategies"
    promise: "How the show rate behind every overbooking limit is computed: go-show and mis-connect corrections, the four-hour snapshot, PNR-based causal models, and a binomial search against a 20-per-10,000 denied-boarding cap."
    part: "Inventory and availability"
  - slug: show-up-modeling
    title: "Overbooking and show-up modeling strategies in aviation"
    promise: "The overbooking limit is set by the variance of the show-up rate, not its mean; explains why binomial and deterministic models are too aggressive, what the truncated normal distribution separates, and how the limit is chosen to maximize net revenue."
    part: "Inventory and availability"
  - slug: overbooking-rm
    title: "Overbooking strategies and revenue management in aviation"
    promise: "Explains why the overbooking limit must be solved together with the fare mix, why the fall-off rate is a more robust input, and how the true cost of a voucher changes the calculation."
    part: "Inventory and availability"
  - slug: discount-allocation
    title: "Discount allocation controls, Littlewood's rule and the Gamma demand model"
    promise: "Explains why a discount seat is sold by comparing today's fare with the expected revenue of a future full-fare passenger, and why protection levels should be computed with a Gamma rather than a normal demand distribution."
    part: "Inventory and availability"
  - slug: gamma-discount-allocation
    title: "Gamma distribution and discount allocation: protection levels and revenue ratios"
    promise: "Explains why the protection level depends only on the demand distribution and the revenue ratio between classes, how the Gamma distribution is parameterised from historical data, and how rejected demand is won back through upsell and recapture."
    part: "Inventory and availability"
  - slug: discount-allocation-optimization
    title: "Discount allocation and booking optimization: EMSR and integrated overbooking"
    promise: "Will explain how the EMSR family decides how many seats to protect for high-fare passengers, why EMSRB earns more, and why merging it with overbooking promises 1-3 percent extra revenue."
    part: "Inventory and availability"
  - slug: inventory-control
    title: "Reservation inventory control and revenue management"
    promise: "How non-nested, parallel nested and serial nested inventory controls do or do not stop a low-value class from blocking a high-value one."
    part: "Inventory and availability"
  - slug: hybrid-inventory-control
    title: "Mixed and hybrid inventory control systems"
    promise: "Mixed nesting that guarantees quota to low-yield traffic, hybrid nesting that isolates channels and forbids seat borrowing, and how threshold nesting derives availability from total seats sold."
    part: "Inventory and availability"
  - slug: inventory-control-logic
    title: "Airline revenue management: inventory control and business logic"
    promise: "Net and threshold nesting, SCIs and segment limits, POS controls: the rules by which a revenue management decision reaches the sales screen."
    part: "Inventory and availability"
  - slug: shared-cabin-funnel-flights
    title: "Shared cabin inventory and funnel flights"
    promise: "What counting one seat in two cabins and selling two flights under one number gains in load factor and visibility, and what it costs in inventory synchronization and during disruptions."
    part: "Inventory and availability"
  - slug: rm-performance
    title: "Measuring airline revenue management performance"
    promise: "Splits RM performance indicators into pre-departure and post-departure measures, and explains why RASM and CASM must be read together, how spoilage and denied boarding costs are tracked, and how forecast error is interrogated with MAD, bias and WMAPE."
    part: "Revenue management"
  - slug: revenue-opportunity-model
    title: "The revenue opportunity model (ROM) and measuring airline revenue management performance"
    promise: "How ROM separates revenue management's contribution from the market by placing actual revenue between no-control and perfect-control scenarios, and how it splits the loss into spoilage and dilution."
    part: "Revenue management"
  - slug: critical-state-od
    title: "Critical state identification and O&D strategies in revenue management"
    promise: "How KPI thresholds pick which flights deserve attention across 5,000 daily departures and 1.65 million inventory units, when analyst overrides add revenue and when they lose it, and why O&D control replaces leg-based control for connecting traffic."
    part: "Inventory and availability"
  - slug: inventory-control-strategies
    title: "Airline inventory control strategies and network effects"
    promise: "Explains why the same last seat sells for 225 dollars with no controls and 1,712 dollars with itinerary controls, and how a promotion on one route ripples through the rest of the network."
    part: "Inventory and availability"
  - slug: virtual-nesting
    title: "Airline revenue management: an analysis of virtual nesting"
    promise: "How thousands of itinerary classes are clustered into a few nested virtual buckets by the passenger's net network value (CER), and how inventory is controlled through those buckets."
    part: "Inventory and availability"
  - slug: virtual-nesting-dual-indexing
    title: "Virtual nesting and dual indexing: who gets the seat in airline inventory"
    promise: "How net value (CER), found by subtracting a leg-specific displacement cost from the fare, spreads seats across four virtual buckets regardless of booking class, why the same K class can be open for one O&D and closed for another, and why dual indexing, which values a connecting passenger separately on each leg, is enough in a network where 70 percent of traffic connects and the average trip uses 1.7 legs."
    part: "Inventory and availability"
  - slug: dynamic-virtual-nesting
    title: "Dynamic virtual nesting and revenue management analysis"
    promise: "Explains why the bucket an itinerary falls into is decided at request time, and why bucket boundaries should be drawn by dynamic programming that minimizes displacement cost rather than by equal traffic."
    part: "Inventory and availability"
  - slug: od-optimization
    title: "Airline revenue management and O&D optimization: virtual nesting and CER"
    promise: "How hundreds of O&D-class combinations are ranked by CER rather than fare and partitioned by dynamic programming into the eight virtual buckets a reservation system allows, and why the mapping must be fed with flown ticketed data."
    part: "Inventory and availability"
  - slug: continuous-nesting-bid-price
    title: "Continuous nesting and bid price control systems"
    promise: "Explains how continuous nesting prices every seat by its opportunity cost instead of allocating it to buckets: the net contribution rule, bid prices that move with each sale and cancellation, linear gradients versus bid price curves, and how market variables like POS enter the decision."
    part: "Inventory and availability"
  - slug: network-optimization-models
    title: "Airline revenue management: network optimization models"
    promise: "How the model that maximizes expected network revenue under capacity constraints is built from Rsc, Dsc, Cj, Isc and Xsc, how bid prices emerge as the dual values of leg capacity, why deterministic demand produces aggressive controls, and how Lagrangian relaxation shrinks the computation on large networks."
    part: "Inventory and availability"
  - slug: network-optimization-technical
    title: "Network optimization and leg decomposition in revenue management"
    promise: "The assumptions a network optimization engine needs to get right: fast table lookups for Gamma demand, Lagrangian improvement and stopping criteria, nested inventory and bid price-based proration."
    part: "Inventory and availability"
  - slug: network-optimization-strategy
    title: "Airline revenue management and network optimization strategies"
    promise: "How inventory is managed with bid prices under O&D control, why network optimization must cover a full day's schedule and rerun 5 to 50 times a day, and why dynamic programming gives way to hybrid models on large networks."
    part: "Inventory and availability"
  - slug: od-seat-availability
    title: "O&D revenue management and seat availability calculation"
    promise: "Explains how a booking request passes a physical check and then a financial check against the total bid price, how the same product opens differently by point of sale, and how this logic is attached to a legacy CRS."
    part: "Inventory and availability"
  - slug: fare-qualification-rules
    title: "Fare qualification rules in passenger valuation"
    promise: "Which rules filter the qualified fare behind net contribution in O&D inventory, why NDC forces the market value table to give way to real-time pricing, and how the point of commencement values the return segment."
    part: "Inventory and availability"
  - slug: post-process-nesting
    title: "Airline revenue management and inventory control systems: a post-process nesting analysis"
    promise: "Explains how network optimization output is translated into nested limits on a legacy host CRS, how satellite processors work around TPF/ALCS constraints, and how branded fare families replaced cryptic fare codes."
    part: "Inventory and availability"
  - slug: branded-fare-families
    title: "Branded fare families and connectivity architecture"
    promise: "Explains how a branded fare bundle is built, why price consistency between brands rests on an inequality, and why 30 booking classes do not fit into the GDS's 26-letter alphabet."
    part: "Offers and merchandising"
  - slug: inventory-gds-integration
    title: "Airline inventory management and GDS integration systems"
    promise: "Four integration levels from AVS/AVN teletype to DCS/DCA: what the agent sees, when confirmation arrives, and why O&D control is only possible at the top level."
    part: "Inventory and availability"
  - slug: inventory-od-control
    title: "Airline inventory control and O&D management"
    promise: "We examine the three mechanisms that make O&D control hold at the point of sale (market restricted flights, married segments and journey data) and the trade-off between GDS polling fees and control discipline."
    part: "Inventory and availability"
  - slug: reservation-inventory-logic
    title: "Airline reservation and inventory management: strategic business logic analysis"
    promise: "Shows how inventory answers a seat request by looking at who asks, from where and as part of which journey, through Married to Journey, the POS hierarchy, POC and bid-price control of off-tariff fares."
    part: "Inventory and availability"
---

Aviation is one of the rare domains where engineers say "why is this so
complicated" and almost all of the complexity turns out to have **a real
reason**.

I am writing this file because the most instructive modelling mistakes I have
seen in my career are concentrated here. Thinking a reservation is a row,
thinking a seat is a stock item, thinking a delay is an exception — all three
get made in other domains too, but in aviation the consequences show up
immediately.

My sources are public: IATA standards, published incident and outage reports,
and airlines' own technical documentation. Nothing here is internal knowledge
belonging to a particular company.
