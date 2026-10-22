import {
  Award, Briefcase, Building2, Compass, Cpu, Eye, Globe2, Handshake, HeartPulse, Leaf, Lightbulb,
  MapPin, Megaphone, Newspaper, Phone, Rocket, ShieldAlert, ShieldCheck, Swords, TrendingUp, Users, Wallet,
  type LucideIcon,
} from "lucide-react";
import { titleCaseFromCode, type CompanyProfile } from "@/lib/companyData";

export interface IntelligenceField {
  key: string;
  label: string;
  value?: string;
}
export interface IntelligenceSection {
  id: string;
  title: string;
  icon: LucideIcon;
  fields: IntelligenceField[];
}

const SCHEMA: [string, LucideIcon, string[]][] = [
  ["Company Identity", Building2, ["name", "short_name", "category", "company_type", "nature_of_company", "incorporation_year", "employee_size", "headquarters_address"]],
  ["Overview & Vision", Eye, ["overview_text", "vision_statement", "mission_statement", "core_values", "history_timeline"]],
  ["Leadership", Users, ["ceo_name", "ceo_linkedin_url", "key_leaders", "board_members", "warm_intro_pathways", "decision_maker_access"]],
  ["Funding & Financials", Wallet, ["annual_revenue", "annual_profit", "revenue_mix", "valuation", "yoy_growth_rate", "profitability_status", "key_investors", "recent_funding_rounds", "total_capital_raised", "customer_acquisition_cost", "customer_lifetime_value", "cac_ltv_ratio", "burn_rate", "runway_months", "burn_multiplier"]],
  ["Global Presence", Globe2, ["operating_countries", "office_count", "office_locations"]],
  ["Products & Services", Briefcase, ["offerings_description", "focus_sectors", "pain_points_addressed", "top_customers", "case_studies", "product_pipeline"]],
  ["Technology Stack", Cpu, ["tech_stack", "ai_ml_adoption_level", "intellectual_property", "r_and_d_investment", "cybersecurity_posture", "tech_adoption_rating", "innovation_roadmap"]],
  ["Partnerships & Ecosystem", Handshake, ["technology_partners", "partnership_ecosystem", "industry_associations"]],
  ["Competitive Landscape", Swords, ["key_competitors", "market_share_percentage", "competitive_advantages", "unique_differentiators", "weaknesses_gaps", "benchmark_vs_peers"]],
  ["Market Opportunity", Compass, ["tam", "sam", "som", "future_projections", "strategic_priorities", "go_to_market_strategy", "key_challenges_needs"]],
  ["Core Value Proposition & ESG", Leaf, ["core_value_proposition", "esg_ratings", "carbon_footprint", "ethical_sourcing", "sustainability_csr"]],
  ["Culture & Work Life", Lightbulb, ["work_culture_summary", "manager_quality", "psychological_safety", "feedback_culture", "diversity_metrics", "diversity_inclusion_score", "ethical_standards", "burnout_risk", "mission_clarity", "crisis_behavior", "employee_turnover", "avg_retention_tenure", "hiring_velocity", "layoff_history"]],
  ["Recent News & Milestones", Newspaper, ["recent_news", "exit_strategy_history"]],
  ["Sales & Customer Metrics", TrendingUp, ["sales_motion", "customer_concentration_risk", "churn_rate", "net_promoter_score"]],
  ["Risk & Compliance", ShieldAlert, ["regulatory_status", "legal_issues", "supply_chain_dependencies", "geopolitical_risks", "macro_risks"]],
  ["Work Location & Commute", MapPin, ["remote_policy_details", "flexibility_level", "typical_hours", "overtime_expectations", "weekend_work", "location_centrality", "public_transport_access", "cab_policy", "airport_commute_time", "office_zone_type"]],
  ["Safety & Wellbeing", ShieldCheck, ["area_safety", "safety_policies", "infrastructure_safety", "emergency_preparedness", "health_support", "leave_policy"]],
  ["Career Growth & Learning", Rocket, ["training_spend", "onboarding_quality", "learning_culture", "exposure_quality", "mentorship_availability", "internal_mobility", "promotion_clarity", "tools_access", "role_clarity", "early_ownership", "work_impact", "execution_thinking_balance", "automation_level", "cross_functional_exposure", "skill_relevance", "exit_opportunities", "global_exposure", "network_strength"]],
  ["Brand & Reputation", Award, ["brand_value", "brand_sentiment_score", "awards_recognitions", "external_recognition", "client_quality", "company_maturity", "customer_testimonials", "event_participation", "marketing_video_url"]],
  ["Compensation & Benefits", HeartPulse, ["fixed_vs_variable_pay", "bonus_predictability", "esops_incentives", "family_health_insurance", "relocation_support", "lifestyle_benefits"]],
  ["Digital Presence & Ratings", Megaphone, ["website_url", "linkedin_url", "twitter_handle", "facebook_url", "instagram_url", "website_quality", "website_rating", "website_traffic_rank", "social_media_followers", "glassdoor_rating", "indeed_rating", "google_rating"]],
  ["Contact Information", Phone, ["primary_contact_email", "primary_phone_number", "contact_person_name", "contact_person_title", "contact_person_email", "contact_person_phone"]],
];

export function buildIntelligenceSections(profile?: CompanyProfile | null): IntelligenceSection[] {
  return SCHEMA.map(([title, icon, keys]) => ({
    id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    title,
    icon,
    fields: keys.map((key) => ({ key, label: titleCaseFromCode(key), value: profile?.fields[key] })),
  }));
}
