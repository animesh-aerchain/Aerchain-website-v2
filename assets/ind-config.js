/* Per-industry settings for the industry pages (hero chain, leak beam order, seasonality). */
window.INDCFG = {
  fmcg: {
    chain: { stages: [['Commodity', 'markets', 6], ['Ingredient', 'suppliers', 13], ['Plants and', 'co-packers', 8], ['Carriers', 'and 3PLs', 9], ['Retail', 'and trade', 11]],
      tags: [[0, 'Cocoa cover at 5 weeks. Fix the next lot now?'], [2, 'Co-packer yield 95.4% against 97.5% agreed.'], [4, 'Agency invoice above the rate card.'], [3, 'Spot load 18% over the lane rate.'], [1, 'Board index down 4%. Reopen the carton price?']] },
    beam: { order: ['Ingredients and raw materials', 'Packaging', 'Co-manufacturing', 'Logistics and distribution', 'Marketing', 'IT, facilities and services'],
      short: ['Ingredients', 'Packaging', 'Co-packing', 'Logistics', 'Marketing', 'IT and facilities'], noun: 'consumer goods company' },
    season: [[1, 'Crop and harvest pricing windows', 'Cover position and market signal brought together, so the buy is ready before the window opens.'],
      [3, 'Annual packaging tenders', 'Board and film priced on the index; only the conversion cost is left to negotiate.'],
      [6, 'Festive and peak-season build', 'Co-packer capacity and point-of-sale quantities checked against the plan.'],
      [8, 'Agency and media reviews', 'Rate cards and rebate clauses benchmarked before the review starts.'],
      [11, 'Rebate settlement', 'Volume tiers claimed from orders and receipts, not from memory.']]
  },
  automotive: {
    chain: { stages: [['Raw', 'materials', 6], ['Tier 3', 'suppliers', 14], ['Tier 2', 'suppliers', 11], ['Tier 1', 'suppliers', 7], ['OEM', 'plants', 5]],
      tags: [[0, 'Steel index down 6%. 3 part prices still on the old index.'], [2, 'Chip lead time now 26 weeks on a Tier 2 part.'], [3, 'Engineering change adds 2.1%. Check the cost model.'], [4, 'Warranty claim not yet recovered from the supplier.'], [3, 'Air expedite requested. Approve the cost?']] },
    beam: { order: ['Metals and castings', 'Electronics and components', 'Plastics, rubber and trims', 'Logistics', 'MRO and tooling', 'Plant and machinery', 'IT, facilities and services'],
      short: ['Metals', 'Electronics', 'Plastics and trims', 'Logistics', 'MRO and tooling', 'Plant', 'IT and facilities'], noun: 'automotive company' }
  },
  manufacturing: {
    chain: { stages: [['Raw', 'materials', 6], ['Component', 'suppliers', 13], ['Your', 'plants', 6], ['Distributors,', 'carriers', 9], ['Customers', '', 8]],
      tags: [[0, 'Steel index down 5%. Reopen 4 part prices?'], [1, 'Sole supplier. Lead time now 18 weeks.'], [2, 'Plant B pays 12% more for the same bearing.'], [3, 'Spot load 15% over the lane rate.'], [1, 'Engineering change adds 3%. Check the model.']] },
    beam: { order: ['Raw materials', 'Components and sub-assemblies', 'Packaging', 'Logistics', 'MRO', 'Capex', 'IT, facilities and services'],
      short: ['Raw materials', 'Components', 'Packaging', 'Logistics', 'MRO', 'Capex', 'IT and facilities'], noun: 'manufacturer' }
  },
  chemicals: {
    chain: { stages: [['Feedstock', 'markets', 5], ['Producers', 'and traders', 11], ['Plants', 'and tollers', 7], ['Terminals', 'and carriers', 9], ['Customers', '', 8]],
      tags: [[0, 'Naphtha down 7%. Formula price not yet moved.'], [2, 'Toller yield 2 points under agreement.'], [3, 'Tanker waiting 3 days. Dispute demurrage?'], [1, 'Catalyst settlement below the assay estimate.'], [2, 'Turnaround scope up 9%. Approve?']] },
    beam: { order: ['Feedstocks and intermediates', 'Catalysts and additives', 'Packaging', 'Logistics', 'MRO and plant services', 'IT, facilities and services'],
      short: ['Feedstocks', 'Catalysts', 'Packaging', 'Logistics', 'Plant services', 'IT and facilities'], noun: 'chemicals company' }
  },
  pharma: {
    chain: { stages: [['API', 'makers', 9], ['CMOs and', 'CDMOs', 7], ['Your', 'plants', 5], ['Distributors', '', 8], ['Hospitals,', 'pharmacies', 11]],
      tags: [[0, 'Single API source. Qualify a second?'], [1, 'CMO slot in March still unfilled.'], [3, 'Temperature excursion on lane 4. Claim the loss?'], [2, 'Artwork change will scrap 40k cartons.'], [1, 'Study change order above the rate card.']] },
    beam: { order: ['APIs and excipients', 'Primary and secondary packaging', 'Lab equipment and consumables', 'Clinical and R&D services', 'Marketing and medical affairs', 'IT, facilities and services'],
      short: ['APIs', 'Packaging', 'Lab supplies', 'Clinical and R&D', 'Marketing', 'IT and facilities'], noun: 'pharma company' }
  },
  bfsi: {
    chain: { stages: [['Software', 'vendors', 10], ['Cloud and', 'data providers', 7], ['Service', 'firms', 11], ['Business', 'units', 6], ['Branches', 'and offices', 10]],
      tags: [[0, 'Renewal uplift above the 5% cap.'], [1, '12 terminals still billing for leavers.'], [2, 'Rate card exceeded on 3 roles.'], [0, 'Notice window closes in 9 days.'], [2, 'SOW hours 30% over scope.']] },
    beam: { order: ['Technology', 'Professional services', 'Outsourcing and BPO', 'Facilities and real estate', 'Marketing', 'Corporate services'],
      short: ['Technology', 'Professional services', 'Outsourcing', 'Facilities', 'Marketing', 'Corporate'], noun: 'financial services firm' }
  },
  healthcare: {
    chain: { stages: [['Medical', 'suppliers', 10], ['Distributors', '', 8], ['Central', 'stores', 5], ['Hospitals', '', 7], ['Wards and', 'theatres', 12]],
      tags: [[1, 'Contract price missing from the item master.'], [4, 'Implant billed with no theatre record.'], [2, 'Stock expires in 60 days. Transfer it?'], [3, 'Off-formulary drug requested.'], [0, 'Shortage alert on a critical drug.']] },
    beam: { order: ['Medical consumables', 'Pharmaceuticals', 'Lab and diagnostics', 'Medical equipment', 'Facilities', 'IT, facilities and services'],
      short: ['Consumables', 'Pharmaceuticals', 'Lab', 'Equipment', 'Facilities', 'IT'], noun: 'healthcare provider' }
  },
  tech: {
    chain: { stages: [['Hardware', 'makers', 8], ['Cloud', 'providers', 5], ['Software', 'vendors', 13], ['Contractors', '', 9], ['Your', 'teams', 7]],
      tags: [[1, 'Cloud commitment 70% used, 3 months left.'], [2, '214 seats unused before renewal.'], [3, 'Contractor rate above the card.'], [4, 'New tool on 6 cards. Approve it?'], [0, 'Lease ends in 30 days. Return it?']] },
    beam: { order: ['Cloud and infrastructure', 'Hardware', 'Software and SaaS', 'Contractors and professional services', 'Marketing', 'Facilities and workplace'],
      short: ['Cloud', 'Hardware', 'Software', 'Contractors', 'Marketing', 'Workplace'], noun: 'technology company' }
  },
  retail: {
    chain: { stages: [['Brands', 'and makers', 13], ['Distribution', 'centers', 5], ['Carriers', '', 8], ['Stores', '', 12], ['Online', 'orders', 6]],
      tags: [[0, 'Allowance earned, not yet claimed.'], [3, 'Short delivery invoiced in full.'], [0, 'Cost increase asked. Counter on the index?'], [2, 'Peak lane short of capacity.'], [3, 'POS kits for 40 stores that opted out.']] },
    beam: { order: ['Goods for resale', 'Logistics', 'Store operations', 'Store fit-outs', 'Marketing', 'IT, facilities and services'],
      short: ['Goods for resale', 'Logistics', 'Store operations', 'Fit-outs', 'Marketing', 'IT and facilities'], noun: 'retailer' }
  },
  energy: {
    chain: { stages: [['Fuel', 'markets', 5], ['OEMs and', 'suppliers', 11], ['EPC', 'contractors', 7], ['Field', 'services', 9], ['Plants', 'and grid', 6]],
      tags: [[1, 'Transformer lead time now 3 years.'], [3, 'Turnaround scope up 12%. Approve?'], [2, 'Rental crane still on hire.'], [0, 'Formula price off the index.'], [2, 'Delay damages due. Apply them?']] },
    beam: { order: ['Fuel and feedstock', 'Equipment and materials', 'EPC and projects', 'Field services and MRO', 'Logistics', 'IT, facilities and services'],
      short: ['Fuel', 'Equipment', 'Projects', 'Field services', 'Logistics', 'IT and facilities'], noun: 'energy company' }
  },
  infra: {
    chain: { stages: [['Steel and', 'cement', 5], ['Equipment', 'makers', 10], ['EPC', 'contractors', 8], ['Sites', '', 11], ['Assets in', 'service', 6]],
      tags: [[2, 'Running bill ahead of measured work.'], [3, 'Free-issue steel 4% over the drawings.'], [1, 'Long-lead switchgear. Order now?'], [0, 'Steel index down 6%. Reopen the rate?'], [2, 'Delay damages due on a late package.']] },
    beam: { order: ['Steel and cement', 'Electrical equipment', 'Mechanical and material handling', 'Instrumentation and MEP', 'Civil and structural works', 'O&M services', 'MRO, spares and logistics', 'IT and corporate'],
      short: ['Steel and cement', 'Electrical', 'Mechanical', 'Instrumentation', 'Civil works', 'O&M', 'Spares', 'IT'], noun: 'infrastructure group' }
  }
};
