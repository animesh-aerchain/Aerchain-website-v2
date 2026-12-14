// IndustryPicker: "Every industry buys differently…" Left: the headline and a 3-column grid of
// industry tiles (photo + Aerchain industry icon). Right: the size stepper and what SpendOS gives back
// (money won back, people's time freed) plus a link to the industry page. Same benchmark model and
// data as the Aerchain site's industry lens. Every tile photo is replaceable.
import * as React from "react"
import { useEffect, useMemo, useRef, useState } from "react"
import { addPropertyControls, ControlType } from "framer"
import {
    motion,
    AnimatePresence,
    animate,
    useReducedMotion,
} from "framer-motion"

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */

type Img = { src: string; srcSet?: string; alt?: string }
type Props = {
    title: string
    subtitle: string
    theme: "Light" | "Dark"
    accent: string
    exploreBase: string
    disclaimer: string
    method: string
    background: string
    loadFonts: boolean
    [k: string]: any
}

const LENS: any = {
    def: "automotive",
    steps: [1, 2, 5, 10, 20, 50, 100],
    vh: {
        posPerBillion: 15000,
        hoursPerFte: 1800,
        hoursPerPo: { Direct: 12, Indirect: 2.5, Capex: 40 },
        leakPct: { Direct: 2.5, Indirect: 8, Capex: 5 },
        efficiency: { Direct: [48, 82], Indirect: [32, 92], Capex: [40, 80] },
        cycleFactor: { Direct: 1.6, Indirect: 0.8, Capex: 3 },
        stages: [
            "Intake",
            "Sourcing",
            "Approvals",
            "Contracting",
            "PO and pay",
        ],
        stageSplit: [
            [0.14, 0.36, 0.24, 0.14, 0.12],
            [0.06, 0.46, 0.12, 0.2, 0.16],
        ],
    },
    yh: {
        indexLag: { label: "Index pass-through lag", remains: 0.2 },
        surchargeStick: {
            label: "Surcharges that never come off",
            remains: 0.25,
        },
        ppvPlants: { label: "Price variance across sites", remains: 0.2 },
        singleSource: { label: "Single-source premium", remains: 0.4 },
        shouldCost: { label: "Opaque cost breakdowns", remains: 0.3 },
        ecnPricing: { label: "Engineering change pricing", remains: 0.3 },
        tooling: { label: "Tooling paid twice", remains: 0.2 },
        priceDowns: { label: "Annual price-downs missed", remains: 0.15 },
        spotBroker: { label: "Broker and spot buys", remains: 0.3 },
        accessorials: { label: "Unchecked accessorial charges", remains: 0.15 },
        spotFreight: { label: "Spot freight premium", remains: 0.3 },
        premiumFreight: {
            label: "Premium and expedited freight",
            remains: 0.3,
        },
        demurrage: { label: "Demurrage and detention", remains: 0.2 },
        mroMaverick: { label: "Off-catalog buying", remains: 0.1 },
        emergency: { label: "Emergency-order premium", remains: 0.3 },
        dupParts: { label: "Duplicate parts and records", remains: 0.25 },
        dupVendors: { label: "Duplicate vendors", remains: 0.25 },
        rateDrift: { label: "Rate-card drift", remains: 0.1 },
        sowScope: { label: "Scope creep in SOWs", remains: 0.35 },
        uncompeted: { label: "Uncompeted awards", remains: 0.2 },
        offContract: { label: "Off-contract buying", remains: 0.1 },
        shelfware: { label: "Unused licenses", remains: 0.25 },
        autoRenew: { label: "Silent auto-renewals", remains: 0.15 },
        shadowIT: { label: "Shadow purchases", remains: 0.2 },
        commitWaste: { label: "Unused cloud commitments", remains: 0.3 },
        mediaRebates: { label: "Undisclosed rebates and fees", remains: 0.3 },
        estimateBilling: { label: "Billing to estimate", remains: 0.2 },
        localPOS: { label: "Fragmented local buying", remains: 0.25 },
        termsUnrealised: {
            label: "Rebates and credits not claimed",
            remains: 0.2,
        },
        invoiceErr: { label: "Invoice errors and duplicates", remains: 0.15 },
        changeOrders: { label: "Change orders and variations", remains: 0.35 },
        milestones: { label: "Milestone payments", remains: 0.3 },
        bidLevelling: { label: "Unleveled bids", remains: 0.3 },
        formulaPrice: { label: "Formula pricing errors", remains: 0.15 },
        qualityCost: { label: "Quality and compliance failures", remains: 0.4 },
        specProliferation: { label: "Spec proliferation", remains: 0.35 },
        artworkWriteoff: { label: "Change-driven write-offs", remains: 0.4 },
        buyingTiming: { label: "Poor buy timing", remains: 0.4 },
        conversionCost: {
            label: "Unbenchmarked conversion fees",
            remains: 0.35,
        },
        renewalNoBench: { label: "Renewals on old terms", remains: 0.3 },
        slaCredits: { label: "SLA credits not claimed", remains: 0.15 },
        ppi: { label: "Preference-item variation", remains: 0.35 },
        contractPrice: { label: "Contract price not applied", remains: 0.15 },
        formulary: { label: "Off-formulary purchases", remains: 0.2 },
        costPerTest: { label: "Hidden cost per test", remains: 0.3 },
        serviceBundles: { label: "Bundled service contracts", remains: 0.35 },
        allowances: { label: "Vendor allowances unclaimed", remains: 0.2 },
        costChanges: { label: "Cost increases accepted", remains: 0.3 },
        studyChangeOrders: { label: "Study change orders", remains: 0.4 },
        passThrough: { label: "Unreconciled pass-through costs", remains: 0.2 },
        scientistsDirect: { label: "Direct buying by labs", remains: 0.1 },
        longLead: { label: "Late long-lead buys", remains: 0.3 },
        returnables: { label: "Returnable packaging losses", remains: 0.3 },
        warrantyRecovery: {
            label: "Warranty costs not recovered",
            remains: 0.4,
        },
        scrapValue: { label: "Scrap sold below metal value", remains: 0.3 },
        catalystReclaim: {
            label: "Precious metals not reclaimed",
            remains: 0.3,
        },
        tolling: { label: "Toll processing fees unchecked", remains: 0.3 },
        coldChain: { label: "Cold-chain losses absorbed", remains: 0.3 },
        takeOrPay: { label: "Reserved capacity left unused", remains: 0.35 },
        posmWaste: {
            label: "Point-of-sale material never used",
            remains: 0.35,
        },
        yieldLoss: { label: "Co-packer yield gaps", remains: 0.25 },
        marketData: { label: "Market data paid for leavers", remains: 0.25 },
        telecomBilling: {
            label: "Circuits billed after closure",
            remains: 0.2,
        },
        upliftCap: { label: "Renewal uplifts above the cap", remains: 0.15 },
        leaseOverrun: { label: "Leases running past term", remains: 0.2 },
        implantBilling: {
            label: "Consignment stock not reconciled",
            remains: 0.25,
        },
        expiry: { label: "Stock that expires on the shelf", remains: 0.3 },
        shortShip: { label: "Short deliveries paid in full", remains: 0.2 },
        storeEnergy: { label: "Utilities on default tariffs", remains: 0.3 },
        turnaround: { label: "Shutdown scope growth", remains: 0.35 },
        offHire: { label: "Equipment kept on hire", remains: 0.2 },
        raBilling: {
            label: "Running bills ahead of measured work",
            remains: 0.25,
        },
        freeIssue: {
            label: "Free-issue material not reconciled",
            remains: 0.25,
        },
        ldRecovery: { label: "Delay damages not recovered", remains: 0.3 },
    },
    xh: {
        automotive: {
            "Metals and castings": [
                ["indexLag", 0.2609],
                ["shouldCost", 0.1739],
                ["ppvPlants", 0.1739],
                ["surchargeStick", 0.1304],
                ["invoiceErr", 0.1304],
                ["scrapValue", 0.1304],
            ],
            "Electronics and components": [
                ["singleSource", 0.2609],
                ["spotBroker", 0.2174],
                ["priceDowns", 0.2174],
                ["invoiceErr", 0.1739],
                ["warrantyRecovery", 0.1304],
            ],
            "Plastics, rubber and trims": [
                ["tooling", 0.2273],
                ["ecnPricing", 0.2273],
                ["shouldCost", 0.1818],
                ["priceDowns", 0.1364],
                ["ppvPlants", 0.1364],
                ["warrantyRecovery", 0.0909],
            ],
            Logistics: [
                ["accessorials", 0.3],
                ["spotFreight", 0.25],
                ["premiumFreight", 0.25],
                ["invoiceErr", 0.2],
            ],
            "MRO and tooling": [
                ["mroMaverick", 0.3],
                ["emergency", 0.3],
                ["dupParts", 0.25],
                ["invoiceErr", 0.15],
            ],
            "Plant and machinery": [
                ["bidLevelling", 0.3],
                ["changeOrders", 0.3],
                ["milestones", 0.2],
                ["serviceBundles", 0.2],
            ],
        },
        manufacturing: {
            "Raw materials": [
                ["indexLag", 0.2609],
                ["surchargeStick", 0.1739],
                ["ppvPlants", 0.1739],
                ["buyingTiming", 0.1304],
                ["invoiceErr", 0.1304],
                ["scrapValue", 0.1304],
            ],
            "Components and sub-assemblies": [
                ["shouldCost", 0.2609],
                ["singleSource", 0.1739],
                ["ecnPricing", 0.1739],
                ["ppvPlants", 0.1304],
                ["invoiceErr", 0.1304],
                ["warrantyRecovery", 0.1304],
            ],
            Packaging: [
                ["specProliferation", 0.35],
                ["localPOS", 0.25],
                ["surchargeStick", 0.2],
                ["invoiceErr", 0.2],
            ],
            MRO: [
                ["mroMaverick", 0.3],
                ["emergency", 0.3],
                ["dupParts", 0.25],
                ["invoiceErr", 0.15],
            ],
            Logistics: [
                ["accessorials", 0.35],
                ["spotFreight", 0.3],
                ["premiumFreight", 0.15],
                ["invoiceErr", 0.2],
            ],
            Capex: [
                ["changeOrders", 0.35],
                ["bidLevelling", 0.3],
                ["milestones", 0.2],
                ["serviceBundles", 0.15],
            ],
        },
        chemicals: {
            "Feedstocks and intermediates": [
                ["formulaPrice", 0.3182],
                ["indexLag", 0.1818],
                ["ppvPlants", 0.1818],
                ["buyingTiming", 0.0909],
                ["invoiceErr", 0.1364],
                ["tolling", 0.0909],
            ],
            "Catalysts and additives": [
                ["singleSource", 0.2692],
                ["shouldCost", 0.1538],
                ["termsUnrealised", 0.1538],
                ["qualityCost", 0.1154],
                ["invoiceErr", 0.0769],
                ["catalystReclaim", 0.2308],
            ],
            Packaging: [
                ["localPOS", 0.3],
                ["returnables", 0.25],
                ["specProliferation", 0.2],
                ["invoiceErr", 0.25],
            ],
            Logistics: [
                ["demurrage", 0.35],
                ["spotFreight", 0.25],
                ["accessorials", 0.2],
                ["invoiceErr", 0.2],
            ],
            "MRO and plant services": [
                ["emergency", 0.28],
                ["rateDrift", 0.2],
                ["mroMaverick", 0.16],
                ["dupParts", 0.16],
                ["turnaround", 0.2],
            ],
        },
        pharma: {
            "APIs and excipients": [
                ["singleSource", 0.3043],
                ["shouldCost", 0.1739],
                ["qualityCost", 0.1739],
                ["termsUnrealised", 0.1304],
                ["invoiceErr", 0.087],
                ["takeOrPay", 0.1304],
            ],
            "Primary and secondary packaging": [
                ["artworkWriteoff", 0.35],
                ["specProliferation", 0.3],
                ["uncompeted", 0.2],
                ["invoiceErr", 0.15],
            ],
            "Clinical and R&D services": [
                ["studyChangeOrders", 0.3636],
                ["passThrough", 0.2273],
                ["uncompeted", 0.1818],
                ["rateDrift", 0.1364],
                ["coldChain", 0.0909],
            ],
            "Lab equipment and consumables": [
                ["scientistsDirect", 0.3043],
                ["serviceBundles", 0.1739],
                ["termsUnrealised", 0.1739],
                ["uncompeted", 0.1304],
                ["invoiceErr", 0.087],
                ["expiry", 0.1304],
            ],
            "Marketing and medical affairs": [
                ["mediaRebates", 0.25],
                ["estimateBilling", 0.25],
                ["rateDrift", 0.2],
                ["uncompeted", 0.15],
                ["offContract", 0.15],
            ],
        },
        fmcg: {
            "Ingredients and raw materials": [
                ["buyingTiming", 0.3],
                ["indexLag", 0.2],
                ["ppvPlants", 0.2],
                ["qualityCost", 0.15],
                ["invoiceErr", 0.15],
            ],
            Packaging: [
                ["specProliferation", 0.3],
                ["artworkWriteoff", 0.25],
                ["surchargeStick", 0.2],
                ["ppvPlants", 0.15],
                ["invoiceErr", 0.1],
            ],
            "Co-manufacturing": [
                ["conversionCost", 0.3077],
                ["qualityCost", 0.1538],
                ["termsUnrealised", 0.1538],
                ["invoiceErr", 0.1538],
                ["yieldLoss", 0.2308],
            ],
            Marketing: [
                ["mediaRebates", 0.25],
                ["estimateBilling", 0.2083],
                ["uncompeted", 0.2083],
                ["localPOS", 0.1667],
                ["posmWaste", 0.1667],
            ],
            "Logistics and distribution": [
                ["spotFreight", 0.3],
                ["accessorials", 0.25],
                ["invoiceErr", 0.25],
                ["premiumFreight", 0.2],
            ],
        },
        bfsi: {
            Technology: [
                ["shelfware", 0.2273],
                ["commitWaste", 0.1894],
                ["autoRenew", 0.1515],
                ["shadowIT", 0.1136],
                ["invoiceErr", 0.0757],
                ["marketData", 0.1515],
                ["upliftCap", 0.0909],
            ],
            "Professional services": [
                ["uncompeted", 0.3],
                ["rateDrift", 0.3],
                ["sowScope", 0.25],
                ["passThrough", 0.15],
            ],
            "Outsourcing and BPO": [
                ["slaCredits", 0.3],
                ["renewalNoBench", 0.3],
                ["sowScope", 0.25],
                ["invoiceErr", 0.15],
            ],
            "Facilities and real estate": [
                ["localPOS", 0.35],
                ["invoiceErr", 0.25],
                ["emergency", 0.2],
                ["slaCredits", 0.2],
            ],
            Marketing: [
                ["uncompeted", 0.3],
                ["mediaRebates", 0.25],
                ["estimateBilling", 0.25],
                ["offContract", 0.2],
            ],
            "Corporate services": [
                ["offContract", 0.2917],
                ["dupVendors", 0.2083],
                ["localPOS", 0.1667],
                ["invoiceErr", 0.1667],
                ["telecomBilling", 0.1667],
            ],
        },
        healthcare: {
            "Medical consumables": [
                ["ppi", 0.2766],
                ["contractPrice", 0.1976],
                ["termsUnrealised", 0.1581],
                ["emergency", 0.0791],
                ["invoiceErr", 0.0791],
                ["implantBilling", 0.1185],
                ["expiry", 0.0909],
            ],
            Pharmaceuticals: [
                ["formulary", 0.2727],
                ["termsUnrealised", 0.2727],
                ["contractPrice", 0.2273],
                ["invoiceErr", 0.1364],
                ["coldChain", 0.0909],
            ],
            "Medical equipment": [
                ["serviceBundles", 0.3043],
                ["bidLevelling", 0.2609],
                ["uncompeted", 0.1739],
                ["termsUnrealised", 0.1304],
                ["leaseOverrun", 0.1304],
            ],
            Facilities: [
                ["localPOS", 0.3],
                ["slaCredits", 0.25],
                ["invoiceErr", 0.25],
                ["emergency", 0.2],
            ],
            "Lab and diagnostics": [
                ["costPerTest", 0.4],
                ["renewalNoBench", 0.3],
                ["termsUnrealised", 0.15],
                ["invoiceErr", 0.15],
            ],
        },
        tech: {
            "Cloud and infrastructure": [
                ["commitWaste", 0.45],
                ["autoRenew", 0.2],
                ["uncompeted", 0.2],
                ["invoiceErr", 0.15],
            ],
            Hardware: [
                ["specProliferation", 0.25],
                ["uncompeted", 0.2083],
                ["termsUnrealised", 0.1667],
                ["localPOS", 0.125],
                ["invoiceErr", 0.0833],
                ["leaseOverrun", 0.1667],
            ],
            "Software and SaaS": [
                ["shelfware", 0.2917],
                ["shadowIT", 0.2083],
                ["autoRenew", 0.2083],
                ["dupVendors", 0.125],
                ["upliftCap", 0.1667],
            ],
            "Contractors and professional services": [
                ["rateDrift", 0.3],
                ["sowScope", 0.3],
                ["uncompeted", 0.25],
                ["passThrough", 0.15],
            ],
            Marketing: [
                ["uncompeted", 0.35],
                ["offContract", 0.25],
                ["mediaRebates", 0.2],
                ["estimateBilling", 0.2],
            ],
            "Facilities and workplace": [
                ["offContract", 0.2609],
                ["localPOS", 0.2609],
                ["dupVendors", 0.1739],
                ["invoiceErr", 0.1739],
                ["telecomBilling", 0.1304],
            ],
        },
        retail: {
            "Goods for resale": [
                ["allowances", 0.2917],
                ["costChanges", 0.25],
                ["invoiceErr", 0.1667],
                ["termsUnrealised", 0.125],
                ["shortShip", 0.1667],
            ],
            "Store operations": [
                ["localPOS", 0.24],
                ["emergency", 0.24],
                ["slaCredits", 0.16],
                ["invoiceErr", 0.16],
                ["storeEnergy", 0.2],
            ],
            Logistics: [
                ["spotFreight", 0.3],
                ["accessorials", 0.25],
                ["invoiceErr", 0.25],
                ["premiumFreight", 0.2],
            ],
            Marketing: [
                ["localPOS", 0.25],
                ["mediaRebates", 0.2083],
                ["uncompeted", 0.2083],
                ["estimateBilling", 0.1667],
                ["posmWaste", 0.1667],
            ],
            "Store fit-outs": [
                ["changeOrders", 0.35],
                ["bidLevelling", 0.3],
                ["specProliferation", 0.2],
                ["milestones", 0.15],
            ],
        },
        energy: {
            "Fuel and feedstock": [
                ["formulaPrice", 0.35],
                ["demurrage", 0.25],
                ["buyingTiming", 0.2],
                ["invoiceErr", 0.2],
            ],
            "Equipment and materials": [
                ["longLead", 0.3],
                ["specProliferation", 0.25],
                ["indexLag", 0.2],
                ["invoiceErr", 0.15],
                ["ppvPlants", 0.1],
            ],
            "EPC and projects": [
                ["changeOrders", 0.3478],
                ["milestones", 0.2174],
                ["bidLevelling", 0.1739],
                ["invoiceErr", 0.1304],
                ["ldRecovery", 0.1304],
            ],
            "Field services and MRO": [
                ["emergency", 0.2182],
                ["rateDrift", 0.1818],
                ["dupParts", 0.1818],
                ["mroMaverick", 0.1455],
                ["turnaround", 0.1818],
                ["offHire", 0.0909],
            ],
            Logistics: [
                ["demurrage", 0.3],
                ["spotFreight", 0.3],
                ["accessorials", 0.2],
                ["invoiceErr", 0.2],
            ],
        },
        infra: {
            "Electrical equipment": [
                ["bidLevelling", 0.25],
                ["longLead", 0.2],
                ["ldRecovery", 0.2],
                ["serviceBundles", 0.15],
                ["invoiceErr", 0.2],
            ],
            "Steel and cement": [
                ["indexLag", 0.3],
                ["freeIssue", 0.3],
                ["ppvPlants", 0.2],
                ["invoiceErr", 0.2],
            ],
            "Civil and structural works": [
                ["raBilling", 0.3],
                ["changeOrders", 0.3],
                ["milestones", 0.2],
                ["ldRecovery", 0.2],
            ],
            "Mechanical and material handling": [
                ["bidLevelling", 0.3],
                ["serviceBundles", 0.25],
                ["changeOrders", 0.25],
                ["milestones", 0.2],
            ],
            "Instrumentation and MEP": [
                ["specProliferation", 0.3],
                ["changeOrders", 0.25],
                ["bidLevelling", 0.25],
                ["invoiceErr", 0.2],
            ],
            "O&M services": [
                ["rateDrift", 0.3],
                ["slaCredits", 0.25],
                ["uncompeted", 0.25],
                ["invoiceErr", 0.2],
            ],
            "MRO, spares and logistics": [
                ["offHire", 0.25],
                ["emergency", 0.25],
                ["mroMaverick", 0.2],
                ["dupParts", 0.15],
                ["spotFreight", 0.15],
            ],
            "IT and corporate": [
                ["autoRenew", 0.3],
                ["offContract", 0.25],
                ["shelfware", 0.25],
                ["invoiceErr", 0.2],
            ],
        },
    },
    bh: [
        ["rateDrift", 0.25],
        ["uncompeted", 0.25],
        ["offContract", 0.2],
        ["autoRenew", 0.15],
        ["invoiceErr", 0.15],
    ],
    Ch: {
        Direct: [
            { role: "Category manager", share: 0.16, remains: 0.6 },
            { role: "Buyers", share: 0.3, remains: 0.2 },
            { role: "{quality}", share: 0.14, remains: 0.6 },
            {
                role: "Plant and function approvers",
                share: 0.12,
                remains: 0.35,
            },
            { role: "Contract counsel", share: 0.06, remains: 0.5 },
            { role: "AP and finance", share: 0.22, remains: 0.15 },
        ],
        Indirect: [
            { role: "Category manager", share: 0.06, remains: 0.6 },
            { role: "Buyers", share: 0.32, remains: 0.1 },
            { role: "Requesters and approvers", share: 0.3, remains: 0.25 },
            { role: "Contract counsel", share: 0.05, remains: 0.5 },
            { role: "AP and finance", share: 0.27, remains: 0.12 },
        ],
        Capex: [
            {
                role: "Project and engineering leads",
                share: 0.25,
                remains: 0.6,
            },
            { role: "Category manager", share: 0.15, remains: 0.6 },
            { role: "Buyers", share: 0.18, remains: 0.3 },
            { role: "Senior approvers", share: 0.12, remains: 0.5 },
            { role: "Contract counsel", share: 0.1, remains: 0.6 },
            { role: "Finance and AP", share: 0.2, remains: 0.25 },
        ],
    },
    hh: [
        {
            id: "automotive",
            name: "Automotive",
            noun: "automotive company",
            icon: "car",
            spendShare: 0.7,
            qualityRole: "Supplier quality (SQE)",
            summary:
                "Automotive buyers watch steel, aluminum and chips closely, yet value still slips through index prices that never come back down and parts with no qualified second source. Meanwhile MRO, tooling and logistics create most of the purchase orders with the least scrutiny. SpendOS puts agents on both.",
            categories: [
                {
                    name: "Metals and castings",
                    group: "Direct",
                    spend: 32,
                    pos: 5,
                },
                {
                    name: "Electronics and components",
                    group: "Direct",
                    spend: 24,
                    pos: 6,
                },
                {
                    name: "Plastics, rubber and trims",
                    group: "Direct",
                    spend: 14,
                    pos: 7,
                },
                { name: "Logistics", group: "Indirect", spend: 9, pos: 14 },
                {
                    name: "MRO and tooling",
                    group: "Indirect",
                    spend: 7,
                    pos: 43,
                },
                {
                    name: "IT, facilities and services",
                    group: "Indirect",
                    spend: 8,
                    pos: 22,
                },
                {
                    name: "Plant and machinery",
                    group: "Capex",
                    spend: 6,
                    pos: 3,
                },
            ],
        },
        {
            id: "manufacturing",
            name: "Industrial manufacturing",
            noun: "manufacturer",
            icon: "factory",
            spendShare: 0.6,
            qualityRole: "Engineering and quality",
            summary:
                "In industrial manufacturing, raw materials and components get the attention, but commodity swings rarely flow back into contract prices. The real workload is MRO, spares and freight: thousands of small, urgent orders bought at list price. That is the gap SpendOS closes first.",
            categories: [
                { name: "Raw materials", group: "Direct", spend: 38, pos: 7 },
                {
                    name: "Components and sub-assemblies",
                    group: "Direct",
                    spend: 22,
                    pos: 9,
                },
                { name: "Packaging", group: "Direct", spend: 6, pos: 8 },
                { name: "MRO", group: "Indirect", spend: 9, pos: 41 },
                { name: "Logistics", group: "Indirect", spend: 10, pos: 15 },
                {
                    name: "IT, facilities and services",
                    group: "Indirect",
                    spend: 9,
                    pos: 18,
                },
                { name: "Capex", group: "Capex", spend: 6, pos: 2 },
            ],
        },
        {
            id: "chemicals",
            name: "Chemicals",
            noun: "chemicals company",
            icon: "flask",
            spendShare: 0.6,
            qualityRole: "HSE and quality",
            summary:
                "Chemicals procurement is ruled by feedstock formulas, hazmat logistics and plant turnarounds. Formula prices go unchecked against indices, demurrage gets paid without question, and emergency MRO skips the process altogether. SpendOS checks every formula, charge and urgent buy.",
            categories: [
                {
                    name: "Feedstocks and intermediates",
                    group: "Direct",
                    spend: 44,
                    pos: 5,
                },
                {
                    name: "Catalysts and additives",
                    group: "Direct",
                    spend: 10,
                    pos: 6,
                },
                { name: "Packaging", group: "Direct", spend: 7, pos: 9 },
                { name: "Logistics", group: "Indirect", spend: 13, pos: 16 },
                {
                    name: "MRO and plant services",
                    group: "Indirect",
                    spend: 14,
                    pos: 46,
                },
                {
                    name: "IT, facilities and services",
                    group: "Indirect",
                    spend: 12,
                    pos: 18,
                },
            ],
        },
        {
            id: "pharma",
            name: "Pharma and life sciences",
            noun: "pharma company",
            icon: "pill",
            spendShare: 0.35,
            qualityRole: "QA and regulatory affairs",
            summary:
                "Pharma spend is shaped by qualification and compliance: APIs stay single-sourced because requalifying takes months, and every supplier carries GMP documents someone tracks by hand. Lab consumables and services create most of the orders. SpendOS runs both, with the audit trail regulators expect.",
            categories: [
                {
                    name: "APIs and excipients",
                    group: "Direct",
                    spend: 30,
                    pos: 6,
                },
                {
                    name: "Primary and secondary packaging",
                    group: "Direct",
                    spend: 12,
                    pos: 10,
                },
                {
                    name: "Clinical and R&D services",
                    group: "Indirect",
                    spend: 18,
                    pos: 9,
                },
                {
                    name: "Lab equipment and consumables",
                    group: "Indirect",
                    spend: 9,
                    pos: 37,
                },
                {
                    name: "Marketing and medical affairs",
                    group: "Indirect",
                    spend: 17,
                    pos: 18,
                },
                {
                    name: "IT, facilities and services",
                    group: "Indirect",
                    spend: 14,
                    pos: 20,
                },
            ],
        },
        {
            id: "fmcg",
            name: "FMCG and F&B",
            noun: "consumer goods company",
            icon: "basket",
            spendShare: 0.55,
            qualityRole: "QA and food safety",
            summary:
                "FMCG lives on commodity timing, packaging complexity and food safety. Ingredients get bought by habit rather than market signal, SKU proliferation fragments packaging buys, and marketing and distribution spend escapes comparison. SpendOS brings every one of them under one view.",
            categories: [
                {
                    name: "Ingredients and raw materials",
                    group: "Direct",
                    spend: 40,
                    pos: 8,
                },
                { name: "Packaging", group: "Direct", spend: 16, pos: 10 },
                { name: "Co-manufacturing", group: "Direct", spend: 7, pos: 3 },
                { name: "Marketing", group: "Indirect", spend: 15, pos: 17 },
                {
                    name: "Logistics and distribution",
                    group: "Indirect",
                    spend: 12,
                    pos: 22,
                },
                {
                    name: "IT, facilities and services",
                    group: "Indirect",
                    spend: 10,
                    pos: 40,
                },
            ],
        },
        {
            id: "bfsi",
            name: "Banking and financial services",
            noun: "financial services firm",
            icon: "bank",
            spendShare: 0.15,
            qualityRole: "Risk and compliance",
            summary:
                "Financial services spend is almost all indirect: technology, professional services and outsourcing, under heavy audit and regulatory scrutiny. Licenses auto-renew, statements of work skip competition and every branch buys alone. SpendOS adds the rigor, and the audit trail, without adding people.",
            categories: [
                { name: "Technology", group: "Indirect", spend: 38, pos: 16 },
                {
                    name: "Professional services",
                    group: "Indirect",
                    spend: 22,
                    pos: 12,
                },
                {
                    name: "Outsourcing and BPO",
                    group: "Indirect",
                    spend: 12,
                    pos: 4,
                },
                {
                    name: "Facilities and real estate",
                    group: "Indirect",
                    spend: 12,
                    pos: 24,
                },
                { name: "Marketing", group: "Indirect", spend: 10, pos: 14 },
                {
                    name: "Corporate services",
                    group: "Indirect",
                    spend: 6,
                    pos: 30,
                },
            ],
        },
        {
            id: "healthcare",
            name: "Healthcare providers",
            noun: "healthcare provider",
            icon: "health",
            spendShare: 0.4,
            qualityRole: "Clinical and biomedical leads",
            summary:
                "For hospitals, consumables and drugs are most of the spend: thousands of SKUs, physician preferences and rebates nobody claims. Equipment service contracts and reagent rentals hide the true cost per test. SpendOS standardizes what can be, and checks what can\u2019t.",
            categories: [
                {
                    name: "Medical consumables",
                    group: "Direct",
                    spend: 30,
                    pos: 34,
                },
                {
                    name: "Pharmaceuticals",
                    group: "Direct",
                    spend: 24,
                    pos: 18,
                },
                {
                    name: "Medical equipment",
                    group: "Capex",
                    spend: 12,
                    pos: 3,
                },
                { name: "Facilities", group: "Indirect", spend: 12, pos: 16 },
                {
                    name: "IT, facilities and services",
                    group: "Indirect",
                    spend: 14,
                    pos: 26,
                },
                {
                    name: "Lab and diagnostics",
                    group: "Direct",
                    spend: 8,
                    pos: 3,
                },
            ],
        },
        {
            id: "tech",
            name: "Technology",
            noun: "technology company",
            icon: "chip",
            spendShare: 0.45,
            qualityRole: "Engineering and security",
            summary:
                "Tech companies spend on cloud, hardware, SaaS and people, often faster than procurement can see. Committed cloud goes under-used, shadow SaaS is bought on cards and statements of work are signed without competition. SpendOS makes every request visible and competed.",
            categories: [
                {
                    name: "Cloud and infrastructure",
                    group: "Direct",
                    spend: 34,
                    pos: 6,
                },
                { name: "Hardware", group: "Direct", spend: 14, pos: 10 },
                {
                    name: "Software and SaaS",
                    group: "Indirect",
                    spend: 20,
                    pos: 24,
                },
                {
                    name: "Contractors and professional services",
                    group: "Indirect",
                    spend: 16,
                    pos: 14,
                },
                { name: "Marketing", group: "Indirect", spend: 10, pos: 16 },
                {
                    name: "Facilities and workplace",
                    group: "Indirect",
                    spend: 6,
                    pos: 30,
                },
            ],
        },
        {
            id: "retail",
            name: "Retail",
            noun: "retailer",
            icon: "store",
            spendShare: 0.7,
            qualityRole: "Store operations",
            summary:
                "In retail, goods for resale dominate the money, but store operations, logistics and marketing create most of the work. Vendor allowances go unclaimed and every store buys its own repairs. SpendOS claims what you are owed and pools what stores buy alone.",
            categories: [
                {
                    name: "Goods for resale",
                    group: "Direct",
                    spend: 62,
                    pos: 12,
                },
                {
                    name: "Store operations",
                    group: "Indirect",
                    spend: 9,
                    pos: 30,
                },
                { name: "Logistics", group: "Indirect", spend: 12, pos: 18 },
                { name: "Marketing", group: "Indirect", spend: 7, pos: 14 },
                {
                    name: "IT, facilities and services",
                    group: "Indirect",
                    spend: 6,
                    pos: 20,
                },
                { name: "Store fit-outs", group: "Capex", spend: 4, pos: 6 },
            ],
        },
        {
            id: "energy",
            name: "Energy and utilities",
            noun: "energy company",
            icon: "bolt",
            spendShare: 0.5,
            qualityRole: "Engineering and HSE",
            summary:
                "Energy spend swings between huge tenders and endless field work. Formula-priced fuel goes unchecked, EPC variations creep, and emergency maintenance skips the process. SpendOS evaluates the big tenders and runs the long tail, with every variation checked against contract.",
            categories: [
                {
                    name: "Fuel and feedstock",
                    group: "Direct",
                    spend: 34,
                    pos: 4,
                },
                {
                    name: "Equipment and materials",
                    group: "Direct",
                    spend: 18,
                    pos: 12,
                },
                { name: "EPC and projects", group: "Capex", spend: 20, pos: 5 },
                {
                    name: "Field services and MRO",
                    group: "Indirect",
                    spend: 14,
                    pos: 45,
                },
                { name: "Logistics", group: "Indirect", spend: 6, pos: 14 },
                {
                    name: "IT, facilities and services",
                    group: "Indirect",
                    spend: 8,
                    pos: 20,
                },
            ],
        },
        {
            id: "infra",
            name: "Infrastructure and conglomerates",
            noun: "infrastructure group",
            icon: "tower",
            spendShare: 0.6,
            qualityRole: "Project QA/QC",
            summary:
                "Infrastructure money sits in a few big packages: transformers, structural steel, civil works. Value slips through running bills paid ahead of measured work, free-issue steel and cement never reconciled, and delay damages waived by default. Meanwhile O&M, spares and equipment hire raise most of the orders. SpendOS puts agents on both.",
            categories: [
                {
                    name: "Electrical equipment",
                    group: "Capex",
                    spend: 20,
                    pos: 3,
                },
                {
                    name: "Steel and cement",
                    group: "Direct",
                    spend: 18,
                    pos: 6,
                },
                {
                    name: "Civil and structural works",
                    group: "Capex",
                    spend: 16,
                    pos: 4,
                },
                {
                    name: "Mechanical and material handling",
                    group: "Capex",
                    spend: 10,
                    pos: 3,
                },
                {
                    name: "Instrumentation and MEP",
                    group: "Capex",
                    spend: 8,
                    pos: 5,
                },
                { name: "O&M services", group: "Indirect", spend: 12, pos: 22 },
                {
                    name: "MRO, spares and logistics",
                    group: "Indirect",
                    spend: 10,
                    pos: 42,
                },
                {
                    name: "IT and corporate",
                    group: "Indirect",
                    spend: 6,
                    pos: 15,
                },
            ],
        },
    ],
}

function moneyFmt(e: number) {
    return e >= 1
        ? "$" + e.toFixed(e >= 10 ? 0 : 1) + "B"
        : "$" + Math.round(e * 1e3) + "M"
}

// revenue × sector spend share × benchmark leak rates by spend type
function model(I: any, R: number) {
    const V = LENS.vh,
        Y = LENS.yh,
        X = LENS.xh,
        BH = LENS.bh,
        CH = LENS.Ch
    const B = R * I.spendShare
    let lt = 0,
        la = 0,
        pt = 0,
        pa = 0
    const src: { label: string; cat: string; back: number }[] = []
    const roles: Record<string, { role: string; freed: number }> = {}
    I.categories.forEach((c: any) => {
        const r = ((B * c.spend) / 100) * (V.leakPct[c.group] / 100)
        ;((X[I.id] && X[I.id][c.name]) || BH).forEach((k: any) => {
            const y = Y[k[0]]
            if (!y) return
            const t = r * k[1],
                a = t * y.remains
            lt += t
            la += a
            src.push({ label: y.label, cat: c.name, back: t - a })
        })
        const p =
            (((B * V.posPerBillion * c.pos) / 100) * V.hoursPerPo[c.group]) /
            V.hoursPerFte
        CH[c.group].forEach((e: any) => {
            const n = p * e.share,
                nm = e.role.replace("{quality}", I.qualityRole || "Quality")
            pt += n
            pa += n * e.remains
            const o = roles[nm] || (roles[nm] = { role: nm, freed: 0 })
            o.freed += n * (1 - e.remains)
        })
    })
    src.sort((a, b) => b.back - a.back)
    const rl = Object.values(roles)
        .sort((a, b) => b.freed - a.freed)
        .slice(0, 3)
    return {
        lost: lt,
        back: lt - la,
        total: pt,
        freed: pt - pa,
        src: src.slice(0, 3),
        roles: rl,
        n: I.categories.length,
    }
}

// Aerchain industry icons: 14-unit grid, 1-unit stroke, 45° chamfers
const ICON: Record<string, string> = {
    automotive:
        '<path d="M3.5 6.5L5.5 4.5H8.5L10.5 6.5"/><path d="M3.5 6.5H10.5L11.5 7.5V9.5L10.5 10.5H3.5L2.5 9.5V7.5Z"/><path d="M4.5 11V12M9.5 11V12"/><path d="M4 8h2v1H4zM8 8h2v1H8z" fill="currentColor" stroke="none"/>',
    manufacturing:
        '<path d="M2.5 11.5V5.5L5.5 8.5V5.5L8.5 8.5V2.5H11.5V11.5Z"/><path d="M4 9.5h2v1H4zM7 9.5h2v1H7z" fill="currentColor" stroke="none"/>',
    chemicals:
        '<path d="M4.5 2.5H9.5"/><path d="M5.5 2.5V6.5L2.5 9.5V11.5H11.5V9.5L8.5 6.5V2.5"/><path d="M4 9h6v1.5H4z" fill="currentColor" stroke="none"/>',
    pharma: '<path d="M4.5 4.5H9.5L11.5 6.5V7.5L9.5 9.5H4.5L2.5 7.5V6.5Z"/><path d="M4.5 4.5H7V9.5H4.5L2.5 7.5V6.5Z" fill="currentColor" stroke="none"/><path d="M7 4.5V9.5"/>',
    fmcg: '<path d="M3.5 5.5H10.5L11.5 6.5V10.5L10.5 11.5H3.5L2.5 10.5V6.5Z"/><path d="M5.5 5.5V3.5L6.5 2.5H7.5L8.5 3.5V5.5"/>',
    bfsi: '<path d="M2.5 5.5V4.5L4.5 2.5H9.5L11.5 4.5V5.5Z"/><path d="M4.5 6V10.5M7 6V10.5M9.5 6V10.5"/><path d="M2 11.5H12"/>',
    healthcare:
        '<path d="M5.5 2.5H8.5V5.5H11.5V8.5H8.5V11.5H5.5V8.5H2.5V5.5H5.5Z"/>',
    tech: '<path d="M5.5 4.5H8.5L9.5 5.5V8.5L8.5 9.5H5.5L4.5 8.5V5.5Z"/><path d="M6 6h2v2H6z" fill="currentColor" stroke="none"/><path d="M6 2V4M8 2V4M6 10V12M8 10V12M2 6H4M2 8H4M10 6H12M10 8H12"/>',
    retail: '<path d="M2.5 5.5V3.5L3.5 2.5H10.5L11.5 3.5V5.5Z"/><path d="M3.5 5.5V11.5H10.5V5.5"/><path d="M6 11.5V8.5H8V11.5"/>',
    energy: '<path d="M9.5 2.5L5 7H9L4.5 11.5" stroke-linejoin="bevel"/>',
    infra: '<path d="M3.5 2.5V11.5M10.5 2.5V11.5"/><path d="M2 8.5H12"/><path d="M4 3.5L6 5.5H8L10 3.5"/><path d="M6 5.5V8M8 5.5V8"/>',
}
function IndustryIcon(p: { id: string; size: number; color: string }) {
    return (
        <svg
            width={p.size}
            height={p.size}
            viewBox="0 0 14 14"
            fill="none"
            stroke={p.color}
            strokeWidth={1}
            strokeLinecap="butt"
            strokeLinejoin="miter"
            strokeMiterlimit={3}
            aria-hidden
            style={{ color: p.color, display: "block" }}
            dangerouslySetInnerHTML={{ __html: ICON[p.id] || "" }}
        />
    )
}

const ORDER = [
    "automotive",
    "manufacturing",
    "chemicals",
    "pharma",
    "fmcg",
    "bfsi",
    "healthcare",
    "tech",
    "retail",
    "energy",
    "infra",
]
const NAME: Record<string, string> = {
    automotive: "Automotive",
    manufacturing: "Manufacturing",
    chemicals: "Chemicals",
    pharma: "Pharma",
    fmcg: "Consumer goods",
    bfsi: "Financial services",
    healthcare: "Healthcare",
    tech: "Technology",
    retail: "Retail",
    energy: "Energy and utilities",
    infra: "Infrastructure",
}
const SLUG: Record<string, string> = {
    automotive: "automotive",
    manufacturing: "manufacturing",
    chemicals: "chemicals",
    pharma: "pharma",
    fmcg: "consumer-goods",
    bfsi: "financial-services",
    healthcare: "healthcare",
    tech: "technology",
    retail: "retail",
    energy: "energy",
    infra: "infrastructure",
}
// fallback tints until photos are set
const TINT: Record<string, string> = {
    automotive: "#5B5F66",
    manufacturing: "#6B6458",
    chemicals: "#2F4E6E",
    pharma: "#55636B",
    fmcg: "#7A5E45",
    bfsi: "#77726A",
    healthcare: "#7E8690",
    tech: "#1E2A4A",
    retail: "#5E5149",
    energy: "#5E5A3E",
    infra: "#3E4A54",
}

const FONTS_URL =
    "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..600&family=Special+Gothic:wght@400..700&family=Geist+Mono:wght@400;500&display=swap"
const SERIF = "Newsreader, 'Times New Roman', serif"
const SANS = "'Special Gothic', Inter, system-ui, sans-serif"
const MONO = "'Geist Mono', ui-monospace, monospace"

const THEMES = {
    Light: {
        ink: "#0A0A0A",
        sub: "#5E5D57",
        dim: "#7A7973",
        card: "#FFFFFF",
        edge: "0 0 0 1px rgba(10,10,10,0.06), 0 1px 2px rgba(10,10,10,0.04), 0 24px 48px -32px rgba(10,10,10,0.25)",
        line: "rgba(10,10,10,0.08)",
        track: "rgba(10,10,10,0.08)",
        fill: "#0A0A0A",
        pill: "rgba(10,10,10,0.18)",
        cta: "#0A0A0A",
        ctaInk: "#F6F6F3",
        ring: "#EBEBEA",
        shell: "#E9E9E5",
        shellEdge: "inset 0 0 0 1px rgba(10,10,10,0.04)",
        item: "#F4F4F1",
        lift: "0 0 0 1px rgba(10,10,10,0.04), 0 1px 2px rgba(10,10,10,0.04), 0 14px 32px -16px rgba(10,10,10,0.22)",
        serifW: 330,
    },
    Dark: {
        ink: "#F6F6F3",
        sub: "#A3A39C",
        dim: "#8A8A84",
        card: "#1C1C1B",
        edge: "0 0 0 1px rgba(255,255,255,0.07), 0 24px 48px -32px rgba(0,0,0,0.8)",
        line: "rgba(255,255,255,0.1)",
        track: "rgba(255,255,255,0.1)",
        fill: "#F6F6F3",
        pill: "rgba(255,255,255,0.24)",
        cta: "#F6F6F3",
        ctaInk: "#0A0A0A",
        ring: "#111110",
        shell: "#121211",
        shellEdge: "inset 0 0 0 1px rgba(255,255,255,0.05)",
        item: "#262625",
        lift: "0 0 0 1px rgba(255,255,255,0.06), 0 14px 32px -16px rgba(0,0,0,0.8)",
        serifW: 280,
    },
}
const SETTLE = [0.16, 1, 0.3, 1] as const

// numbers glide to their new value instead of jumping
function Count(p: {
    value: number
    format: (v: number) => string
    style?: React.CSSProperties
}) {
    const ref = useRef<HTMLSpanElement>(null)
    const last = useRef(p.value)
    const reduce = useReducedMotion()
    useEffect(() => {
        const el = ref.current
        if (!el) return
        if (reduce) {
            el.textContent = p.format(p.value)
            last.current = p.value
            return
        }
        const c = animate(last.current, p.value, {
            duration: 0.7,
            ease: SETTLE as any,
            onUpdate: (v) => (el.textContent = p.format(v)),
        })
        last.current = p.value
        return () => c.stop()
    }, [p.value])
    return (
        <span ref={ref} style={p.style}>
            {p.format(p.value)}
        </span>
    )
}

export default function IndustryPicker(props: Props) {
    const C = THEMES[props.theme] || THEMES.Light
    const accent = props.accent || "#FF5A1F"
    const reduce = useReducedMotion()
    const IND = ORDER.map((id) =>
        (LENS.hh as any[]).find((x) => x.id === id)
    ).filter(Boolean)
    const STEPS = LENS.steps as number[]

    useEffect(() => {
        if (!props.loadFonts || typeof document === "undefined") return
        if (document.querySelector("link[data-aerchain-picker]")) return
        const l = document.createElement("link")
        l.rel = "stylesheet"
        l.href = FONTS_URL
        l.setAttribute("data-aerchain-picker", "")
        document.head.appendChild(l)
    }, [props.loadFonts])

    const rootRef = useRef<HTMLDivElement>(null)
    const [w, setW] = useState(1440)
    useEffect(() => {
        const el = rootRef.current
        if (!el) return
        const m = () => setW(el.offsetWidth)
        m()
        if (typeof ResizeObserver === "undefined") return
        const ro = new ResizeObserver(m)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    const wide = w >= 1100
    const narrow = w < 640
    const pad = narrow ? 20 : wide ? 72 : 40

    const [sel, setSel] = useState(0)
    const [step, setStep] = useState(Math.max(0, STEPS.indexOf(10)))
    const [open, setOpen] = useState(false)
    const I = IND[sel]
    const R = STEPS[step]
    const m = useMemo(() => model(I, R), [sel, step])
    const name = NAME[I.id]
    const img = (id: string): Img | undefined => {
        const v = props[id + "Image"]
        return v && v.src ? v : undefined
    }

    // tile grid, sized like the Figma frame (114px tiles, 24px gaps) and scaled down on smaller screens
    const TILE = narrow
        ? 96
        : wide
          ? Math.round(Math.min(114, Math.max(92, w * 0.079)))
          : 108
    const COLS = narrow ? 3 : 3
    const GAP = narrow ? 14 : 24

    const desc: React.CSSProperties = {
        fontFamily: SANS,
        fontSize: 14.5,
        lineHeight: 1.45,
        letterSpacing: "-0.02em",
        color: C.sub,
        margin: 0,
    }
    const k: React.CSSProperties = {
        display: "flex",
        justifyContent: "space-between",
        fontFamily: MONO,
        fontSize: 11.5,
        letterSpacing: "0.04em",
        color: C.dim,
    }
    const row: React.CSSProperties = {
        display: "grid",
        gridTemplateColumns: "1fr auto",
        gap: "2px 16px",
        padding: "11px 0",
        borderTop: `1px solid ${C.line}`,
        alignItems: "center",
    }
    const card: React.CSSProperties = {
        background: C.card,
        boxShadow: C.edge,
        borderRadius: 20,
        padding: 26,
        display: "flex",
        flexDirection: "column",
        gap: 14,
        minWidth: 0,
    }
    const num: React.CSSProperties = {
        fontFamily: SANS,
        fontWeight: 300,
        fontSize: narrow ? 44 : 52,
        lineHeight: 1,
        letterSpacing: "-0.035em",
        fontVariantNumeric: "tabular-nums",
    }
    const bar = (pct: number) => (
        <div
            style={{
                height: 8,
                borderRadius: 8,
                background: C.track,
                position: "relative",
                overflow: "hidden",
            }}
        >
            <motion.i
                initial={false}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, ease: SETTLE as any }}
                style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    borderRadius: 8,
                    background: C.fill,
                }}
            />
        </div>
    )
    const fade = {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -4 },
        transition: { duration: reduce ? 0 : 0.35, ease: SETTLE as any },
    }

    // ---------- left: headline + tiles ----------
    const header = (
        <h2
            style={{
                margin: 0,
                maxWidth: 1000,
                textWrap: "balance" as any,
                fontFamily: SERIF,
                fontVariationSettings: "'opsz' 72",
                fontWeight: C.serifW,
                fontSize: narrow ? 36 : wide ? 56 : 48,
                lineHeight: 1.04,
                letterSpacing: "-0.015em",
                color: C.ink,
                whiteSpace: "pre-line",
            }}
        >
            {props.title}
        </h2>
    )
    const tiles = (
        <div
            role="radiogroup"
            aria-label="Industry"
            style={{
                display: "grid",
                gridTemplateColumns: `repeat(${COLS}, ${TILE}px)`,
                gap: `${GAP - 4}px ${GAP}px`,
                alignContent: "start",
            }}
        >
            {IND.map((x, i) => {
                const on = i === sel
                const im = img(x.id)
                const R = Math.round(TILE * 0.22)
                return (
                    <motion.button
                        key={x.id}
                        role="radio"
                        aria-checked={on}
                        onClick={() => setSel(i)}
                        initial="rest"
                        animate={on ? "on" : "rest"}
                        whileHover={on ? "on" : "hover"}
                        whileTap={{ scale: 0.97 }}
                        style={{
                            padding: 0,
                            border: "none",
                            background: "transparent",
                            cursor: on ? "default" : "pointer",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 12,
                            width: TILE,
                            outlineOffset: 6,
                        }}
                    >
                        <span
                            style={{
                                position: "relative",
                                width: TILE,
                                height: TILE,
                            }}
                        >
                            {/* the selection ring glides from tile to tile */}
                            {on && (
                                <motion.span
                                    layoutId="industry-ring"
                                    transition={
                                        reduce
                                            ? { duration: 0 }
                                            : {
                                                  type: "spring",
                                                  stiffness: 340,
                                                  damping: 32,
                                              }
                                    }
                                    style={{
                                        position: "absolute",
                                        inset: -6,
                                        borderRadius: R + 6,
                                        boxShadow: `0 0 0 2px ${accent}`,
                                        pointerEvents: "none",
                                    }}
                                />
                            )}
                            <motion.span
                                variants={{
                                    rest: { scale: 0.92, y: 0 },
                                    hover: { scale: 0.96, y: -2 },
                                    on: { scale: 1, y: 0 },
                                }}
                                transition={{
                                    type: "spring",
                                    stiffness: 320,
                                    damping: 30,
                                }}
                                style={{
                                    position: "absolute",
                                    inset: 0,
                                    borderRadius: R,
                                    overflow: "hidden",
                                    background: TINT[x.id],
                                    boxShadow: on
                                        ? "0 1px 0 rgba(255,255,255,0.25) inset, 0 20px 36px -18px rgba(10,10,10,0.55)"
                                        : "0 8px 18px -14px rgba(10,10,10,0.4)",
                                    transition: "box-shadow 400ms ease",
                                }}
                            >
                                {im && (
                                    <motion.img
                                        src={im.src}
                                        srcSet={im.srcSet}
                                        alt=""
                                        variants={{
                                            rest: {
                                                filter: "grayscale(0.85) brightness(0.7)",
                                                scale: 1.06,
                                            },
                                            hover: {
                                                filter: "grayscale(0.4) brightness(0.8)",
                                                scale: 1.03,
                                            },
                                            on: {
                                                filter: "grayscale(0) brightness(0.92)",
                                                scale: 1,
                                            },
                                        }}
                                        transition={{
                                            duration: 0.5,
                                            ease: SETTLE as any,
                                        }}
                                        style={{
                                            position: "absolute",
                                            inset: 0,
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                            display: "block",
                                        }}
                                    />
                                )}
                                {/* soft top-to-bottom shade, lighter when picked */}
                                <motion.span
                                    variants={{
                                        rest: { opacity: 1 },
                                        hover: { opacity: 0.8 },
                                        on: { opacity: 0.45 },
                                    }}
                                    transition={{ duration: 0.4 }}
                                    style={{
                                        position: "absolute",
                                        inset: 0,
                                        background:
                                            "linear-gradient(180deg, rgba(10,10,10,0.25) 0%, rgba(10,10,10,0.55) 100%)",
                                    }}
                                />
                                {/* glass sheen on the picked tile */}
                                <motion.span
                                    variants={{
                                        rest: { opacity: 0 },
                                        hover: { opacity: 0 },
                                        on: { opacity: 1 },
                                    }}
                                    transition={{ duration: 0.4 }}
                                    style={{
                                        position: "absolute",
                                        inset: 0,
                                        borderRadius: R,
                                        boxShadow:
                                            "inset 0 0 0 1px rgba(255,255,255,0.28)",
                                        background:
                                            "linear-gradient(160deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 42%)",
                                    }}
                                />
                                <motion.span
                                    variants={{
                                        rest: { opacity: 0.72, scale: 0.94 },
                                        hover: { opacity: 0.9, scale: 0.97 },
                                        on: { opacity: 1, scale: 1 },
                                    }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 320,
                                        damping: 30,
                                    }}
                                    style={{
                                        position: "absolute",
                                        inset: 0,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.35))",
                                    }}
                                >
                                    <IndustryIcon
                                        id={x.id}
                                        size={Math.round(TILE * 0.4)}
                                        color="#FFFFFF"
                                    />
                                </motion.span>
                            </motion.span>
                        </span>
                        <motion.span
                            variants={{
                                rest: { color: C.dim },
                                hover: { color: C.sub },
                                on: { color: C.ink },
                            }}
                            transition={{ duration: 0.3 }}
                            style={{
                                fontFamily: SANS,
                                fontSize: narrow ? 12.5 : 14,
                                fontWeight: 500,
                                letterSpacing: "-0.02em",
                                lineHeight: 1.2,
                                textAlign: "center",
                                textWrap: "balance" as any,
                            }}
                        >
                            {NAME[x.id]}
                        </motion.span>
                    </motion.button>
                )
            })}
        </div>
    )

    // ---------- right: size + what SpendOS gives back ----------
    const stepBtn = (d: -1 | 1) => {
        const off = d < 0 ? step === 0 : step === STEPS.length - 1
        return (
            <button
                aria-label={d < 0 ? "Smaller company" : "Larger company"}
                disabled={off}
                onClick={() =>
                    setStep((s) =>
                        Math.max(0, Math.min(STEPS.length - 1, s + d))
                    )
                }
                style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    border: "none",
                    background: "transparent",
                    color: C.ink,
                    fontSize: 18,
                    cursor: off ? "default" : "pointer",
                    opacity: off ? 0.3 : 1,
                }}
            >
                {d < 0 ? "−" : "+"}
            </button>
        )
    }
    const size = (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
                fontFamily: SERIF,
                fontSize: 22,
                color: C.ink,
            }}
        >
            For a
            <span
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    borderRadius: 999,
                    background: C.card,
                    boxShadow: C.edge,
                    fontFamily: SANS,
                }}
            >
                {stepBtn(-1)}
                <output
                    aria-live="polite"
                    style={{
                        minWidth: 60,
                        textAlign: "center",
                        color: C.ink,
                        fontWeight: 500,
                        fontSize: 16,
                        fontVariantNumeric: "tabular-nums",
                    }}
                >
                    ${R}B
                </output>
                {stepBtn(1)}
            </span>
            <AnimatePresence mode="wait" initial={false}>
                <motion.span key={I.noun} {...fade}>
                    {I.noun}
                </motion.span>
            </AnimatePresence>
        </div>
    )

    // nested card, like an Apple widget: a quiet shell with a header, a raised white card inside, rows as soft pills
    const Ring = (p: {
        pct: number
        size: number
        color: string
        stroke?: number
    }) => {
        const sw = p.stroke ?? 2.5
        const r = (p.size - sw) / 2
        const c = 2 * Math.PI * r
        return (
            <svg
                width={p.size}
                height={p.size}
                viewBox={`0 0 ${p.size} ${p.size}`}
                style={{
                    display: "block",
                    transform: "rotate(-90deg)",
                    flex: "none",
                }}
                aria-hidden
            >
                <circle
                    cx={p.size / 2}
                    cy={p.size / 2}
                    r={r}
                    fill="none"
                    stroke={C.track}
                    strokeWidth={sw}
                />
                <motion.circle
                    cx={p.size / 2}
                    cy={p.size / 2}
                    r={r}
                    fill="none"
                    stroke={p.color}
                    strokeWidth={sw}
                    strokeLinecap="round"
                    strokeDasharray={c}
                    initial={false}
                    animate={{
                        strokeDashoffset:
                            c * (1 - Math.max(0.02, Math.min(1, p.pct))),
                    }}
                    transition={{
                        duration: reduce ? 0 : 0.8,
                        ease: SETTLE as any,
                    }}
                />
            </svg>
        )
    }
    const shell = (o: {
        kicker: string
        title: string
        value: React.ReactNode
        chipPct: number
        chip: string
        color: string
        text: React.ReactNode
        rows: { key: string; t: string; s?: string; v: string; pct: number }[]
    }) => (
        <div
            style={{
                background: C.shell,
                boxShadow: C.shellEdge,
                borderRadius: 32,
                padding: 10,
                display: "flex",
                flexDirection: "column",
                minWidth: 0,
            }}
        >
            <div style={{ textAlign: "center", padding: "16px 16px 18px" }}>
                <div
                    style={{
                        fontFamily: SANS,
                        fontSize: 12.5,
                        letterSpacing: "-0.01em",
                        color: C.dim,
                    }}
                >
                    {o.kicker}
                </div>
                <div
                    style={{
                        fontFamily: SANS,
                        fontSize: 17,
                        fontWeight: 600,
                        letterSpacing: "-0.03em",
                        color: C.ink,
                        marginTop: 2,
                    }}
                >
                    {o.title}
                </div>
            </div>
            <div
                style={{
                    flex: 1,
                    background: C.card,
                    boxShadow: C.lift,
                    borderRadius: 24,
                    padding: narrow ? 20 : 26,
                    display: "flex",
                    flexDirection: "column",
                    gap: 0,
                }}
            >
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-start",
                        gap: 14,
                    }}
                >
                    {o.value}
                    <span
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "6px 10px 6px 7px",
                            borderRadius: 999,
                            background: C.item,
                            fontFamily: SANS,
                            fontSize: 12.5,
                            fontWeight: 500,
                            color: C.sub,
                            whiteSpace: "nowrap",
                            fontVariantNumeric: "tabular-nums",
                        }}
                    >
                        <Ring
                            pct={o.chipPct}
                            size={15}
                            stroke={2.4}
                            color={o.color}
                        />
                        {o.chip}
                    </span>
                </div>
                <p
                    style={{
                        ...desc,
                        fontSize: 14,
                        lineHeight: 1.5,
                        marginTop: 16,
                        marginBottom: 22,
                        maxWidth: 320,
                    }}
                >
                    {o.text}
                </p>
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={I.id + R}
                        {...fade}
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 10,
                        }}
                    >
                        {o.rows.map((r) => (
                            <div
                                key={r.key}
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "minmax(0,1fr) auto",
                                    alignItems: "center",
                                    gap: 16,
                                    minHeight: 60,
                                    boxSizing: "border-box",
                                    padding: "14px 18px",
                                    borderRadius: 16,
                                    background: C.item,
                                }}
                            >
                                <span
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 4,
                                        minWidth: 0,
                                    }}
                                >
                                    <b
                                        style={{
                                            fontFamily: SANS,
                                            fontWeight: 500,
                                            fontSize: 14,
                                            lineHeight: 1.25,
                                            letterSpacing: "-0.02em",
                                            color: C.ink,
                                        }}
                                    >
                                        {r.t}
                                    </b>
                                    {r.s && (
                                        <span
                                            style={{
                                                fontFamily: SANS,
                                                color: C.dim,
                                                fontSize: 12.5,
                                                letterSpacing: "-0.01em",
                                                whiteSpace: "nowrap",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            }}
                                        >
                                            {r.s}
                                        </span>
                                    )}
                                </span>
                                <em
                                    style={{
                                        fontStyle: "normal",
                                        fontFamily: SANS,
                                        fontWeight: 500,
                                        fontSize: 14,
                                        letterSpacing: "-0.02em",
                                        color: C.ink,
                                        fontVariantNumeric: "tabular-nums",
                                    }}
                                >
                                    {r.v}
                                </em>
                            </div>
                        ))}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    )
    const num2: React.CSSProperties = { ...num, fontSize: narrow ? 40 : 46 }
    const money = shell({
        kicker: "Each year",
        title: "Money won back",
        value: (
            <Count
                value={m.back}
                format={moneyFmt}
                style={{ ...num2, color: accent }}
            />
        ),
        chipPct: m.back / m.lost,
        chip: `of ${moneyFmt(m.lost)}`,
        color: accent,
        text: <>won back a year, across {m.n} spend categories.</>,
        rows: m.src.map((s) => ({
            key: s.label + s.cat,
            t: s.label,
            s: s.cat,
            v: moneyFmt(s.back),
            pct: s.back / (m.src[0]?.back || 1),
        })),
    })
    const people = shell({
        kicker: "Full-time equivalents",
        title: "Time given back",
        value: (
            <Count
                value={m.freed}
                format={(v) => String(Math.round(v))}
                style={{ ...num2, color: C.ink }}
            />
        ),
        chipPct: m.freed / m.total,
        chip: `of ${Math.round(m.total)} FTE`,
        color: C.fill,
        text: <>people’s time freed for strategic work.</>,
        rows: m.roles.map((r) => ({
            key: r.role,
            t: r.role,
            v: `${Math.round(r.freed)} FTE`,
            pct: r.freed / (m.roles[0]?.freed || 1),
        })),
    })
    const cta = (
        <a
            href={`${props.exploreBase || "/industries/"}${SLUG[I.id]}`}
            style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: 10,
                paddingRight: 22,
                borderRadius: 20,
                background: C.cta,
                color: C.ctaInk,
                textDecoration: "none",
            }}
        >
            <span
                style={{
                    position: "relative",
                    width: 64,
                    height: 64,
                    flex: "none",
                    borderRadius: 14,
                    overflow: "hidden",
                    background: TINT[I.id],
                }}
            >
                {img(I.id) && (
                    <img
                        src={img(I.id)!.src}
                        alt=""
                        style={{
                            position: "absolute",
                            inset: 0,
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                        }}
                    />
                )}
                <span
                    style={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(10,10,10,0.35)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <IndustryIcon id={I.id} size={28} color="#FFFFFF" />
                </span>
            </span>
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={I.id}
                    {...fade}
                    style={{
                        flex: 1,
                        fontFamily: SANS,
                        fontSize: 17,
                        letterSpacing: "-0.03em",
                        lineHeight: 1.25,
                    }}
                >
                    See how SpendOS works in {name.toLowerCase()}.
                </motion.span>
            </AnimatePresence>
            <span
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 10,
                    fontFamily: SANS,
                    fontSize: 15,
                    letterSpacing: "-0.02em",
                    whiteSpace: "nowrap",
                }}
            >
                Explore
                <span
                    style={{
                        width: 30,
                        height: 30,
                        borderRadius: "50%",
                        background: accent,
                        color: "#FFFFFF",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    →
                </span>
            </span>
        </a>
    )
    const foot = (
        <div
            style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "0 20px",
            }}
        >
            <p style={{ ...desc, fontSize: 13 }}>{props.disclaimer}</p>
            <button
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                style={{
                    minHeight: 40,
                    padding: 0,
                    border: "none",
                    background: "transparent",
                    color: C.sub,
                    fontFamily: SANS,
                    fontSize: 13,
                    cursor: "pointer",
                    display: "inline-flex",
                    gap: 8,
                    alignItems: "center",
                }}
            >
                How this is calculated{" "}
                <span
                    style={{
                        display: "inline-block",
                        transform: open ? "rotate(45deg)" : "none",
                        transition: "transform 300ms ease",
                    }}
                >
                    +
                </span>
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: SETTLE as any }}
                        style={{
                            ...desc,
                            fontSize: 13,
                            flexBasis: "100%",
                            overflow: "hidden",
                        }}
                    >
                        {props.method}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    )

    const right = (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                gap: 22,
                minWidth: 0,
            }}
        >
            {size}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: narrow
                        ? "minmax(0,1fr)"
                        : "minmax(0,1fr) minmax(0,1fr)",
                    gap: 18,
                }}
            >
                {money}
                {people}
            </div>
            {cta}
            {foot}
        </div>
    )

    return (
        <section
            ref={rootRef}
            style={{
                ...props.style,
                width: "100%",
                background: props.background || "transparent",
                padding: `${narrow ? 56 : 72}px ${pad}px`,
                boxSizing: "border-box",
                color: C.ink,
            }}
        >
            {header}
            {wide ? (
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: `200px ${COLS * TILE + (COLS - 1) * GAP}px minmax(0,1fr)`,
                        columnGap: 48,
                        marginTop: 44,
                        alignItems: "start",
                    }}
                >
                    <p
                        style={{
                            margin: 0,
                            fontFamily: SERIF,
                            fontVariationSettings: "'opsz' 24",
                            fontSize: 24,
                            lineHeight: 1.15,
                            color: C.ink,
                        }}
                    >
                        {props.subtitle}
                    </p>
                    {tiles}
                    {right}
                </div>
            ) : (
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 32,
                        marginTop: 32,
                    }}
                >
                    <p
                        style={{
                            margin: 0,
                            fontFamily: SERIF,
                            fontSize: 20,
                            lineHeight: 1.2,
                            color: C.ink,
                        }}
                    >
                        {props.subtitle}
                    </p>
                    {tiles}
                    {right}
                </div>
            )}
        </section>
    )
}

IndustryPicker.defaultProps = {
    title: "Every industry buys differently,\nso see what SpendOS can give back.",
    subtitle: "Pick your industry and your company’s size.",
    theme: "Light",
    accent: "#FF5A1F",
    exploreBase: "/industries/",
    disclaimer:
        "A directional estimate from sector benchmarks, not your data and not a promise.",
    method: "Each figure is revenue × sector spend share × benchmark leak rates by spend type.",
    background: "",
    loadFonts: true,
}

const controls: any = {
    title: {
        type: ControlType.String,
        title: "Title",
        displayTextArea: true,
        defaultValue: IndustryPicker.defaultProps.title,
    },
    subtitle: {
        type: ControlType.String,
        title: "Subtitle",
        displayTextArea: true,
        defaultValue: IndustryPicker.defaultProps.subtitle,
    },
    theme: {
        type: ControlType.Enum,
        title: "Theme",
        options: ["Light", "Dark"],
        defaultValue: "Light",
        displaySegmentedControl: true,
    },
    accent: {
        type: ControlType.Color,
        title: "Accent",
        defaultValue: "#FF5A1F",
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        optional: true,
        description: "Empty = no background.",
    },
    exploreBase: {
        type: ControlType.String,
        title: "Explore link",
        defaultValue: "/industries/",
        description: "Industry slug is added, e.g. /industries/automotive",
    },
}
ORDER.forEach(
    (id) =>
        (controls[id + "Image"] = {
            type: ControlType.ResponsiveImage,
            title: NAME[id],
        })
)
controls.disclaimer = {
    type: ControlType.String,
    title: "Disclaimer",
    displayTextArea: true,
    defaultValue: IndustryPicker.defaultProps.disclaimer,
}
controls.method = {
    type: ControlType.String,
    title: "How calculated",
    displayTextArea: true,
    defaultValue: IndustryPicker.defaultProps.method,
}
controls.loadFonts = {
    type: ControlType.Boolean,
    title: "Load fonts",
    defaultValue: true,
}
addPropertyControls(IndustryPicker, controls)
