import React, { useState, useEffect, useCallback } from "react";
import n8nWorkflow from "@/assets/n8n-workflow.png";
import { usePortfolio } from "@/contexts/PortfolioContext";
import { EditableText } from "@/components/EditableText";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ExternalLink, X, ChevronLeft, ChevronRight, Sparkles, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

// Per-project benefits + outcomes for the details modal
const projectInsights: Record<string, { benefits: string[]; outcomes: string[] }> = {
  "project-7": {
    benefits: [
      "Follows up with every cold prospect automatically — no one is forgotten.",
      "Spaces 15 emails over a month so outreach feels natural, not spammy.",
      "Frees the owner from writing and sending follow-ups by hand.",
    ],
    outcomes: [
      "More replies and booked calls from the same lead list.",
      "A steady, predictable pipeline of new HVAC jobs.",
      "Consistent outreach that runs 24/7 without extra staff.",
    ],
  },
  "project-8": {
    benefits: [
      "Wakes up old customers who haven't booked in a while.",
      "Changes the next message based on how the customer replies.",
      "Turns an existing contact list into new revenue without ad spend.",
    ],
    outcomes: [
      "Repeat bookings from past customers within 30 days.",
      "Lower marketing cost per job.",
      "Hot leads flagged instantly so the team can call right away.",
    ],
  },
  "project-9": {
    benefits: [
      "Automatically chases every quote that was sent but not yet accepted.",
      "Checks at each step if the customer replied, so no awkward double messages.",
      "Removes the stress of remembering who to follow up with.",
    ],
    outcomes: [
      "Higher quote-to-job close rate.",
      "Less money left on the table from forgotten quotes.",
      "A sales process that runs itself.",
    ],
  },
  "project-10": {
    benefits: [
      "Sends instant booking confirmations by SMS and email.",
      "Reminds customers 24h, 3h, 2h and 30 minutes before the visit.",
      "Tags replies and alerts the team when a customer needs attention.",
    ],
    outcomes: [
      "Far fewer no-shows and missed appointments.",
      "A professional experience customers trust.",
      "Technicians' schedules stay full and on time.",
    ],
  },
  "project-3": {
    benefits: [
      "Eliminates hours of manually sorting Gmail attachments every week.",
      "Keeps client files organized in the right Google Drive folders automatically.",
      "Removes the risk of lost or misplaced documents in a busy inbox.",
    ],
    outcomes: [
      "A tidy, audit-ready Drive structure with zero manual effort.",
      "Faster file retrieval for the team and clients.",
      "More time spent on revenue work instead of inbox cleanup.",
    ],
  },
  "project-4": {
    benefits: [
      "Follows up on every quote automatically — no lead goes cold.",
      "Coordinates Asana tasks and Gmail messages across the full sales pipeline.",
      "Keeps the team aligned without endless status-check meetings.",
    ],
    outcomes: [
      "Higher quote-to-close rate from consistent, timely follow-ups.",
      "A predictable sales pipeline the owner can actually trust.",
      "Hours saved each week on manual task and email management.",
    ],
  },
  "project-6": {
    benefits: [
      "Captures leads and books appointments automatically inside GoHighLevel.",
      "Removes manual follow-up steps that usually slow HVAC sales teams.",
      "Standardizes the entire pipeline from first contact to booked job.",
    ],
    outcomes: [
      "More confirmed jobs each week with zero extra admin work.",
      "Shorter time from inquiry to booked appointment.",
      "A repeatable system the business can scale with paid ads.",
    ],
  },
  "sample-coffee-abandoned-cart": {
    benefits: [
      "Wins back possible sales by reminding shoppers who were close to buying",
      "Saves time because follow-ups run without manual work",
      "Stops reminders once the order is completed",
      "Invites shoppers to reply with questions",
    ],
    outcomes: [],
  },
};

// Brand logos
import clickupLogo from "@/assets/brands/clickup.ico";
import tallyLogo from "@/assets/brands/tally.svg";
import jotformLogo from "@/assets/brands/jotform.svg";
import systemeLogo from "@/assets/brands/systeme.png";
import quickbooksLogo from "@/assets/brands/quickbooks.png";
import notionLogo from "@/assets/tools/notion.svg";
import trelloLogo from "@/assets/brands/trello.svg";
import slackLogo from "@/assets/brands/slack.svg";
import zoomLogo from "@/assets/brands/zoom.svg";
import chatgptLogo from "@/assets/tools/chatgpt.svg";
import geminiLogo from "@/assets/brands/gemini.png";
import mailchimpLogo from "@/assets/brands/mailchimp.svg";
import wordpressLogo from "@/assets/tools/wordpress.png";
import canvaLogo from "@/assets/brands/canva.ico";
import shopifyLogo from "@/assets/tools/shopify.svg";
import zapierLogo from "@/assets/tools/zapier.svg";
import airtableLogo from "@/assets/tools/airtable.svg";
import screamingfrogLogo from "@/assets/tools/screamingfrog.png";
import semrushLogo from "@/assets/tools/semrush.svg";
import ahrefsLogo from "@/assets/tools/ahrefs.png";
import gscLogo from "@/assets/tools/googlesearchconsole.svg";
import gaLogo from "@/assets/tools/googleanalytics.svg";
import mozLogo from "@/assets/tools/moz.png";

const brandLogos = [
  { name: "ClickUp", logo: clickupLogo },
  { name: "Tally", logo: tallyLogo },
  { name: "Jotform", logo: jotformLogo },
  { name: "Systeme.io", logo: systemeLogo },
  { name: "QuickBooks", logo: quickbooksLogo },
  { name: "Notion", logo: notionLogo },
  { name: "Trello", logo: trelloLogo },
  { name: "Slack", logo: slackLogo },
  { name: "Zoom", logo: zoomLogo },
  { name: "ChatGPT", logo: chatgptLogo },
  { name: "Gemini", logo: geminiLogo },
  { name: "Mailchimp", logo: mailchimpLogo },
  { name: "WordPress", logo: wordpressLogo },
  { name: "Canva", logo: canvaLogo },
  { name: "Shopify", logo: shopifyLogo },
  { name: "Zapier", logo: zapierLogo },
  { name: "Airtable", logo: airtableLogo },
  { name: "Screaming Frog", logo: screamingfrogLogo },
  { name: "Semrush", logo: semrushLogo },
  { name: "Ahrefs", logo: ahrefsLogo },
  { name: "Google Search Console", logo: gscLogo },
  { name: "Google Analytics", logo: gaLogo },
  { name: "Moz", logo: mozLogo },
];

export function ProjectsSection() {
  const { data, updateData } = usePortfolio();
  const { projects } = data;
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<typeof projects.items[number] | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const totalItems = projects.items.length;

  const goToNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalItems);
  }, [totalItems]);

  const goToPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalItems) % totalItems);
  }, [totalItems]);

  // Auto-play carousel
  useEffect(() => {
    if (!isAutoPlaying || totalItems <= 1) return;
    const interval = setInterval(goToNext, 4000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, goToNext, totalItems]);

  const updateProjectItem = (
    id: string,
    field: "title" | "description",
    value: string
  ) => {
    const newItems = projects.items.map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    );
    updateData({
      projects: { ...projects, items: newItems },
    });
  };

  // Calculate position relative to active index
  const getCardStyle = (index: number) => {
    let offset = index - activeIndex;
    // Wrap around
    if (offset > totalItems / 2) offset -= totalItems;
    if (offset < -totalItems / 2) offset += totalItems;

    const isCenter = offset === 0;
    const isLeft = offset === -1 || (offset === totalItems - 1 && totalItems > 2);
    const isRight = offset === 1 || (offset === -(totalItems - 1) && totalItems > 2);
    const isVisible = Math.abs(offset) <= 1;

    if (isCenter) {
      return {
        transform: "translateX(0) scale(1) rotateY(0deg)",
        zIndex: 30,
        opacity: 1,
        filter: "brightness(1)",
      };
    }
    if (isLeft || offset < 0) {
      return {
        transform: "translateX(-70%) scale(0.8) rotateY(25deg)",
        zIndex: 20,
        opacity: 0.6,
        filter: "brightness(0.5)",
      };
    }
    if (isRight || offset > 0) {
      return {
        transform: "translateX(70%) scale(0.8) rotateY(-25deg)",
        zIndex: 20,
        opacity: 0.6,
        filter: "brightness(0.5)",
      };
    }
    return {
      transform: "translateX(0) scale(0.5) rotateY(0deg)",
      zIndex: 0,
      opacity: 0,
      filter: "brightness(0.3)",
    };
  };

  const categoryColors: Record<string, string> = {
    Automation: "bg-secondary/10 text-secondary border-secondary/20",
    "Web Design": "bg-primary/10 text-primary border-primary/20",
    AI: "bg-primary/10 text-primary border-primary/20",
  };

  return (
    <section id="projects" className="relative py-20 lg:py-32 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      {/* Animated vertical lines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-[3px] bg-gradient-to-t from-transparent via-primary/40 to-transparent animate-line-up rounded-full"
            style={{
              left: `${8 + i * 8}%`,
              height: "150px",
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${3 + (i % 3)}s`,
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">

        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            <span className="text-primary">Workflow</span> Automation
          </h2>
          <EditableText
            value={projects.subtitle}
            onChange={(v) =>
              updateData({ projects: { ...projects, subtitle: v } })
            }
            as="p"
            className="text-muted-foreground max-w-2xl mx-auto"
          />
        </div>

        {/* 3D Carousel */}
        <div
          className="relative w-full mx-auto"
          style={{ perspective: "1200px", height: "520px" }}
          onMouseEnter={() => setIsAutoPlaying(false)}
          onMouseLeave={() => setIsAutoPlaying(true)}
        >
          {projects.items.map((project, index) => {
            const style = getCardStyle(index);
            const isActive = index === activeIndex;

            return (
              <div
                key={project.id}
                className="absolute left-1/2 top-0 w-[340px] md:w-[400px] cursor-pointer"
                style={{
                  ...style,
                  marginLeft: "-170px",
                  transition: "all 0.7s cubic-bezier(0.4, 0, 0.2, 1)",
                  transformStyle: "preserve-3d",
                  pointerEvents: isActive ? "auto" : "none",
                }}
                onClick={() => {
                  if (!isActive) {
                    setActiveIndex(index);
                  } else {
                    setSelectedProject(project);
                  }
                }}
              >
                <div className="rounded-2xl overflow-hidden border border-primary/20 bg-card/80 backdrop-blur-sm shadow-2xl">
                  {/* Image */}
                  {project.image && (
                    <div className="relative w-full h-56 overflow-hidden">
                      <img
                        src={project.image}
                        alt={
                          project.id === "sample-coffee-abandoned-cart"
                            ? "Sample abandoned cart recovery workflow in GoHighLevel"
                            : project.title
                        }
                        className={cn(
                          "w-full h-full object-top",
                          project.id === "sample-coffee-abandoned-cart"
                            ? "object-contain"
                            : "object-cover"
                        )}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                      {isActive && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-background/30">
                          <span className="text-xs bg-background/80 px-3 py-1 rounded-full text-foreground flex items-center gap-1">
                            {project.link ? (
                              <>
                                <ExternalLink className="w-3 h-3" />
                                Click to visit live site
                              </>
                            ) : (
                              "Click to view full image"
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Content */}
                  <div className="p-6">
                    <Badge
                      variant="outline"
                      className={cn(
                        "mb-3 font-medium",
                        categoryColors[project.category] ||
                          "bg-muted text-muted-foreground"
                      )}
                    >
                      {project.category}
                    </Badge>

                    <EditableText
                      value={project.title}
                      onChange={(v) =>
                        updateProjectItem(project.id, "title", v)
                      }
                      as="h3"
                      className="font-bold text-lg mb-2 text-foreground"
                    />
                    {project.note && (
                      <p className="text-xs text-muted-foreground mb-2">
                        {project.note}
                      </p>
                    )}
                    <EditableText
                      value={project.description}
                      onChange={(v) =>
                        updateProjectItem(project.id, "description", v)
                      }
                      as="p"
                      multiline
                      className="text-muted-foreground text-sm leading-relaxed line-clamp-3"
                    />

                    {/* Tags */}
                    {project.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {project.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-1 rounded-md bg-primary/10 text-primary/80"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Stats */}
                    {project.stats.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-border/30">
                        {project.stats.map((stat, i) => (
                          <div key={i} className="text-center">
                            <p className="text-base font-bold text-foreground">
                              {stat.value}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {stat.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Navigation arrows */}
          {totalItems > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToPrev();
                }}
                className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-40 p-3 rounded-full bg-card/80 border border-primary/20 backdrop-blur-sm hover:bg-primary/20 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-foreground" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToNext();
                }}
                className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-40 p-3 rounded-full bg-card/80 border border-primary/20 backdrop-blur-sm hover:bg-primary/20 transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-foreground" />
              </button>
            </>
          )}

          {/* Dots indicator */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex gap-2 z-40">
            {projects.items.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={cn(
                  "w-2.5 h-2.5 rounded-full transition-all duration-300",
                  i === activeIndex
                    ? "bg-primary w-8"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                )}
              />
            ))}
          </div>
        </div>

        {/* Scrolling Logo Bar */}
        <div className="mt-16 lg:mt-24 overflow-hidden">
          <div className="flex animate-scroll-x gap-16 whitespace-nowrap">
            {[...Array(2)].map((_, setIndex) => (
              <div key={setIndex} className="flex gap-16 items-center">
                {brandLogos.map((brand) => (
                  <div
                    key={`${setIndex}-${brand.name}`}
                    className="flex items-center gap-2 opacity-70 hover:opacity-100 transition-opacity"
                  >
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      className="h-8 w-auto object-contain"
                    />
                    <span className="text-muted-foreground font-medium text-sm">
                      {brand.name}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Project Details Modal */}
      <Dialog open={!!selectedProject} onOpenChange={() => setSelectedProject(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 gap-0 bg-background/95 backdrop-blur-sm border-primary/20">
          {selectedProject && (
            <>
              <div className="flex items-center justify-between p-4 border-b border-border/30">
                <h3 className="text-lg font-semibold text-foreground">
                  {selectedProject.title}
                </h3>
                <button
                  onClick={() => setSelectedProject(null)}
                  className="p-2 rounded-full hover:bg-muted transition-colors"
                  aria-label="Close"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              {selectedProject.image && (
                <div className="relative w-full max-h-[420px] overflow-hidden bg-muted border-b border-border/40">
                  <img
                    src={selectedProject.image}
                    alt={
                      selectedProject.id === "sample-coffee-abandoned-cart"
                        ? "Sample abandoned cart recovery workflow in GoHighLevel"
                        : selectedProject.title
                    }
                    className="w-full h-auto object-contain"
                  />
                </div>
              )}

              <div className="p-6 md:p-8">
                {selectedProject.solution ? (
                  <div className="space-y-3 mb-6 text-sm text-muted-foreground leading-relaxed">
                    <p>
                      <span className="font-semibold text-foreground">Problem: </span>
                      {selectedProject.description}
                    </p>
                    <p>
                      <span className="font-semibold text-foreground">Solution: </span>
                      {selectedProject.solution}
                    </p>
                    {selectedProject.note && <p>{selectedProject.note}</p>}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                    {selectedProject.description}
                  </p>
                )}

                <div
                  className={cn(
                    "grid gap-6 mb-6",
                    (projectInsights[selectedProject.id]?.outcomes.length ?? 0) > 0
                      ? "md:grid-cols-2"
                      : "grid-cols-1"
                  )}
                >
                  <div className="rounded-xl border border-primary/15 bg-primary/5 p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="w-5 h-5 text-primary" />
                      <h4 className="font-semibold">How it helps the business owner</h4>
                    </div>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {(projectInsights[selectedProject.id]?.benefits ?? []).map((b, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {(projectInsights[selectedProject.id]?.outcomes.length ?? 0) > 0 && (
                    <div className="rounded-xl border border-secondary/20 bg-secondary/5 p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="w-5 h-5 text-secondary" />
                        <h4 className="font-semibold">The output for their website</h4>
                      </div>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {(projectInsights[selectedProject.id]?.outcomes ?? []).map((o, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="text-secondary mt-1">•</span>
                            <span>{o}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {selectedProject.link && (
                  <a href={selectedProject.link} target="_blank" rel="noopener noreferrer">
                    <button className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium">
                      <ExternalLink className="w-4 h-4" />
                      Visit Live Project
                    </button>
                  </a>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
