import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router";

import SEO from "../../components/SEO";
import ServiceCard from "../../components/ServiceCard";
import BranchCard from "../../components/BranchCard";
import Gallery from "../../components/Gallery";

/* ============================================================
   TYPES
============================================================ */

type Service = {
  _id?: string;

  slug?: string;

  title: string;

  description: string;

  price?: string | number;

  startingPrice?: number;

  maxPrice?: number | null;

  icon?: string;

  image?: string;

  available?: boolean;
};

type Branch = {
  _id?: string;

  name: string;

  label?: string;

  address: string;

  phone?: string;

  openingHours?: string;

  mapUrl?: string;

  active?: boolean;
};

type HomepageStats = {
  establishedYear: number;

  happyClients: number;

  certifiedGraduates: number;
};

export type HomeInitialData = {
  services: Service[];

  branches: Branch[];

  homepageStats: HomepageStats;
};

/* ============================================================
   DEFAULT HOMEPAGE STATS
============================================================ */

const DEFAULT_HOMEPAGE_STATS:
  HomepageStats = {
  establishedYear: 2014,

  happyClients: 5000,

  certifiedGraduates: 200,
};

/* ============================================================
   SEO
============================================================ */

const HOME_SEO = {
  title:
    "Nirjara Beauty | Beauty Salon & Academy in Kathmandu",

  description:
    "Nirjara Beauty is a professional beauty salon and academy in Kathmandu offering hair, makeup, nails, skincare, beauty services and professional beauty training.",

  keywords:
    "Nirjara Beauty, beauty salon Kathmandu, beauty parlour Kathmandu, beauty academy Kathmandu, hair salon Kathmandu, makeup artist Kathmandu, beauty training Nepal",

  canonical:
    "/",

  image:
    "/images/nirjara-og.jpg",
};

/* ============================================================
   COUNTER
============================================================ */

function formatCounter(
  value: number
) {
  if (
    value >= 1000
  ) {
    const thousands =
      value / 1000;

    return `${
      Number.isInteger(
        thousands
      )
        ? thousands
        : thousands.toFixed(
            1
          )
    }K+`;
  }

  return `${value}+`;
}

/* ============================================================
   PRICE COMPATIBILITY
============================================================ */

function getStartingPrice(
  service: Service
): number {
  if (
    typeof service.startingPrice ===
      "number" &&
    Number.isFinite(
      service.startingPrice
    ) &&
    service.startingPrice >= 0
  ) {
    return service.startingPrice;
  }

  const cleaned =
    String(
      service.price ?? ""
    )
      .replace(
        /,/g,
        ""
      )
      .replace(
        /[^0-9.]/g,
        ""
      );

  const parsed =
    Number(
      cleaned
    );

  return cleaned &&
    Number.isFinite(
      parsed
    ) &&
    parsed >= 0
    ? parsed
    : 0;
}

/* ============================================================
   HOME
============================================================ */

export default function Home({
  initialData,
}: {
  initialData?: HomeInitialData;
}) {
  const navigate =
    useNavigate();

  const API_URL =
    import.meta.env
      .VITE_API_URL;

  /* ==========================================================
     DATA
  ========================================================== */

  const [
    services,
    setServices,
  ] =
    useState<Service[]>(
      () =>
        initialData?.services ??
        []
    );

  const [
    branches,
    setBranches,
  ] =
    useState<Branch[]>(
      () =>
        initialData?.branches ??
        []
    );

  const [
    homepageStats,
    setHomepageStats,
  ] =
    useState<HomepageStats>(
      () =>
        initialData?.homepageStats ??
        DEFAULT_HOMEPAGE_STATS
    );

  /* ==========================================================
     BRANCH SLIDER
  ========================================================== */

  const [
    currentBranch,
    setCurrentBranch,
  ] =
    useState(
      0
    );

  const [
    isBranchHovered,
    setIsBranchHovered,
  ] =
    useState(
      false
    );

  /* ==========================================================
     VISIBLE BRANCHES
  ========================================================== */

  const visibleBranches =
    branches.filter(
      (
        branch
      ) =>
        branch.active !==
        false
    );

  const activeBranches =
    visibleBranches.length;

  const desktopBranchTrack = useRef<HTMLDivElement>(null);
  const [desktopBranchPosition, setDesktopBranchPosition] = useState(0);
  const lastDesktopBranchPosition = Math.max(0, activeBranches - 3);

  /* ==========================================================
     STATS
  ========================================================== */

  const currentYear =
    new Date().getFullYear();

  const yearsOfExcellence =
    homepageStats.establishedYear >
    0
      ? Math.max(
          0,
          currentYear -
            homepageStats
              .establishedYear
        )
      : 0;

  const stats = [
    {
      number:
        `${yearsOfExcellence}+`,

      label:
        "Years of Excellence",
    },

    {
      number:
        String(
          activeBranches
        ),

      label:
        activeBranches ===
        1
          ? "Branch"
          : "Branches",
    },

    {
      number:
        formatCounter(
          homepageStats.happyClients
        ),

      label:
        "Happy Clients",
    },

    {
      number:
        formatCounter(
          homepageStats
            .certifiedGraduates
        ),

      label:
        "Certified Graduates",
    },
  ];

  /* ==========================================================
     FETCH SERVICES
  ========================================================== */

  const fetchServices =
    async () => {
      try {
        const response =
          await fetch(
            `${API_URL}/api/services`
          );

        if (
          !response.ok
        ) {
          throw new Error(
            "Failed to load services"
          );
        }

        const data =
          await response.json();

        const list =
          Array.isArray(
            data
          )
            ? data
            : Array.isArray(
                data?.services
              )
            ? data.services
            : Array.isArray(
                data?.data
              )
            ? data.data
            : [];

        setServices(
          list.slice(
            0,
            6
          )
        );
      } catch (
        error
      ) {
        console.error(
          "SERVICE ERROR:",
          error
        );

        setServices(
          []
        );
      }
    };

  /* ==========================================================
     FETCH BRANCHES
  ========================================================== */

  const fetchBranches =
    async () => {
      try {
        const response =
          await fetch(
            `${API_URL}/api/branches`
          );

        if (
          !response.ok
        ) {
          throw new Error(
            `Failed to fetch branches: ${response.status}`
          );
        }

        const data =
          await response.json();

        setBranches(
          Array.isArray(
            data
          )
            ? data
            : Array.isArray(
                data?.branches
              )
            ? data.branches
            : Array.isArray(
                data?.data
              )
            ? data.data
            : []
        );
      } catch (
        error
      ) {
        console.error(
          "BRANCH FETCH ERROR:",
          error
        );

        setBranches(
          []
        );
      }
    };

  /* ==========================================================
     FETCH STATS
  ========================================================== */

  const fetchHomepageStats =
    async () => {
      try {
        const response =
          await fetch(
            `${API_URL}/api/site-settings`
          );

        if (
          !response.ok
        ) {
          throw new Error(
            "Failed to load homepage statistics"
          );
        }

        const data =
          await response.json();

        setHomepageStats({
          establishedYear:
            Number(
              data
                .homepageStats
                ?.establishedYear ??
                DEFAULT_HOMEPAGE_STATS
                  .establishedYear
            ),

          happyClients:
            Number(
              data
                .homepageStats
                ?.happyClients ??
                DEFAULT_HOMEPAGE_STATS
                  .happyClients
            ),

          certifiedGraduates:
            Number(
              data
                .homepageStats
                ?.certifiedGraduates ??
                DEFAULT_HOMEPAGE_STATS
                  .certifiedGraduates
            ),
        });
      } catch (
        error
      ) {
        console.error(
          "HOMEPAGE STATS ERROR:",
          error
        );

        setHomepageStats(
          DEFAULT_HOMEPAGE_STATS
        );
      }
    };

  /* ==========================================================
     INITIAL FETCH
  ========================================================== */

  useEffect(
    () => {
      if (
        initialData
      ) {
        return;
      }

      void fetchServices();

      void fetchBranches();

      void fetchHomepageStats();
    },

    [
      initialData,
    ]
  );

  /* ==========================================================
     AUTO BRANCH SLIDER
  ========================================================== */

  useEffect(
    () => {
      if (
        visibleBranches.length <=
          1 ||
        isBranchHovered
      ) {
        return;
      }

      const interval =
        window.setInterval(
          () => {
            setCurrentBranch(
              (
                previous
              ) =>
                previous >=
                visibleBranches.length -
                  1
                  ? 0
                  : previous +
                    1
            );
          },

          2000
        );

      return () => {
        window.clearInterval(
          interval
        );
      };
    },

    [
      visibleBranches.length,
      isBranchHovered,
    ]
  );

  /* ==========================================================
     RESET BRANCH
  ========================================================== */

  useEffect(
    () => {
      if (
        visibleBranches.length ===
        0
      ) {
        setCurrentBranch(
          0
        );

        return;
      }

      if (
        currentBranch >=
        visibleBranches.length
      ) {
        setCurrentBranch(
          0
        );
      }
    },

    [
      visibleBranches.length,
      currentBranch,
    ]
  );

  /* ==========================================================
     NEXT
  ========================================================== */

  const nextBranch =
    () => {
      if (
        visibleBranches.length ===
        0
      ) {
        return;
      }

      setCurrentBranch(
        (
          previous
        ) =>
          previous >=
          visibleBranches.length -
            1
            ? 0
            : previous +
              1
      );
    };

  /* ==========================================================
     PREVIOUS
  ========================================================== */

  const previousBranch =
    () => {
      if (
        visibleBranches.length ===
        0
      ) {
        return;
      }

      setCurrentBranch(
        (
          previous
        ) =>
          previous <=
          0
            ? visibleBranches.length -
              1
            : previous -
              1
      );
    };

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <>
      <SEO
        title={
          HOME_SEO.title
        }
        description={
          HOME_SEO.description
        }
        keywords={
          HOME_SEO.keywords
        }
        canonical={
          HOME_SEO.canonical
        }
        image={
          HOME_SEO.image
        }
        type="website"
      />

      <div
        className="
          overflow-x-hidden
          bg-[#FFF5F8]
          text-[#3A2A2F]
        "
      >
        {/* ====================================================
            HERO
        ==================================================== */}

        <section
          className="
            relative

            mt-[56px]
            min-h-[calc(100svh-56px)]

            overflow-hidden
            bg-[#3A2A2F]

            lg:mt-[64px]
            lg:min-h-[calc(100vh-64px)]
          "
        >
          {/* VIDEO */}

          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="
              absolute
              inset-0
              z-0

              h-full
              w-full

              object-cover
              object-center
            "
          >
            <source
              src="/videos/hero.mp4"
              type="video/mp4"
            />
          </video>

          {/* VIDEO OVERLAY */}

          <div
            className="
              pointer-events-none
              absolute
              inset-0
              z-[1]

              bg-[#3A2A2F]/5
            "
          />

          {/* LIGHT */}

          <div
            className="
              pointer-events-none
              absolute
              inset-0
              z-[2]

              bg-[radial-gradient(ellipse_at_center,rgba(255,245,248,0.62)_0%,rgba(255,245,248,0.38)_30%,rgba(255,245,248,0.10)_58%,transparent_76%)]
            "
          />

          {/* GRADIENT */}

          <div
            className="
              pointer-events-none
              absolute
              inset-0
              z-[3]

              bg-gradient-to-b
              from-black/[0.02]
              via-transparent
              to-[#3A2A2F]/5
            "
          />

          {/* HERO CONTENT */}

          <div
            className="
              relative
              z-10

              mx-auto

              flex
              min-h-[calc(100svh-56px)]
              max-w-7xl

              items-center
              justify-center

              px-6
              pb-24
              pt-16

              text-center

              sm:px-8
              sm:pt-20

              md:px-12

              lg:min-h-[calc(100vh-64px)]
              lg:px-16
              lg:pt-16
            "
          >
            <div
              className="
                mx-auto
                w-full
                max-w-4xl
              "
            >
              {/* LABEL */}

              <div
                className="
                  flex
                  items-center
                  justify-center
                  gap-4
                "
              >
                <span
                  className="
                    hidden
                    h-px
                    w-10
                    bg-[#E75480]/60

                    sm:block
                  "
                />

                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[3px]
                    text-[#E75480]

                    sm:tracking-[5px]

                    md:text-[11px]
                    md:tracking-[6px]
                  "
                >
                  Kathmandu&apos;s
                  Premier Beauty
                  Destination
                </p>

                <span
                  className="
                    hidden
                    h-px
                    w-10
                    bg-[#E75480]/60

                    sm:block
                  "
                />
              </div>

              {/* TITLE */}

              <h1
                className="
                  mt-8

                  font-serif

                  text-[64px]
                  leading-[0.84]
                  tracking-[-2px]

                  text-[#3A2A2F]

                  drop-shadow-[0_2px_12px_rgba(255,255,255,0.30)]

                  sm:text-[78px]

                  md:text-[96px]

                  lg:text-[112px]
                "
              >
                Nirjara

                <span
                  className="
                    mt-4
                    block

                    font-serif
                    italic

                    text-[#E75480]
                  "
                >
                  Beauty
                </span>
              </h1>

              {/* TAGLINE */}

              <p
                className="
                  mx-auto
                  mt-10
                  max-w-3xl

                  font-serif
                  text-lg
                  italic
                  leading-relaxed

                  text-black

                  sm:text-xl

                  md:text-2xl
                "
              >
                Salon &amp;
                Academy — Where
                Beauty Meets
                Confidence
              </p>

              {/* CTA */}

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/booking"
                  )
                }
                className="
                  group

                  mt-11

                  inline-flex
                  items-center
                  justify-center
                  gap-5

                  rounded-full

                  border
                  border-[#E75480]

                  bg-[#E75480]

                  px-9
                  py-[17px]

                  text-[13px]
                  font-medium
                  uppercase
                  tracking-[3px]

                  text-white

                  shadow-[0_15px_40px_rgba(231,84,128,0.30)]

                  transition-all
                  duration-300

                  hover:-translate-y-1
                  hover:bg-[#D94773]
                  hover:shadow-[0_20px_50px_rgba(231,84,128,0.40)]

                  sm:px-11
                  sm:py-[18px]
                "
              >
                Book a Service

                <span
                  className="
                    text-lg
                    leading-none

                    transition-transform
                    duration-300

                    group-hover:translate-x-1
                  "
                >
                  →
                </span>
              </button>
            </div>
          </div>

          {/* BOTTOM LEFT */}

          <div
            className="
              absolute
              bottom-8
              left-8
              z-10

              hidden
              items-center
              gap-5

              lg:flex

              xl:left-16
            "
          >
            <span
              className="
                h-px
                w-12
                bg-[#E75480]/70
              "
            />

            <p
              className="
                text-[8px]
                font-semibold
                uppercase
                tracking-[4px]

                text-white/90

                drop-shadow-[0_1px_5px_rgba(0,0,0,0.25)]
              "
            >
              Beauty • Wellness • Confidence
            </p>
          </div>

          {/* BOTTOM RIGHT */}

          <div
            className="
              absolute
              bottom-8
              right-8
              z-10

              hidden
              items-center
              gap-5

              lg:flex

              xl:right-16
            "
          >
            <span
              className="
                h-px
                w-12
                bg-[#E75480]/70
              "
            />

            <div
              className="
                text-right
              "
            >
              <p
                className="
                  text-[8px]
                  font-semibold
                  uppercase
                  tracking-[4px]

                  text-white
                "
              >
                Nirjara Beauty
              </p>

              <p
                className="
                  mt-2

                  text-[7px]
                  uppercase
                  tracking-[3px]

                  text-white/80
                "
              >
                Beauty Lives Here
              </p>
            </div>
          </div>
        </section>

        {/* ====================================================
            STATS
        ==================================================== */}

        <section
          className="
            border-y
            border-[#E75480]/10

            bg-white
          "
        >
          <div
            className="
              mx-auto

              grid
              max-w-6xl
              grid-cols-2

              md:grid-cols-4
            "
          >
            {stats.map(
              (
                stat
              ) => (
                <div
                  key={
                    stat.label
                  }
                  className="
                    border-r
                    border-[#E75480]/10

                    px-4
                    py-7

                    text-center

                    last:border-r-0

                    sm:px-6
                    sm:py-9
                  "
                >
                  <h2
                    className="
                      font-serif
                      text-3xl
                      text-[#E75480]

                      sm:text-4xl
                    "
                  >
                    {
                      stat.number
                    }
                  </h2>

                  <p
                    className="
                      mt-2

                      text-[9px]
                      uppercase
                      tracking-[1.8px]

                      text-[#8A6F78]

                      sm:text-xs
                      sm:tracking-[2px]
                    "
                  >
                    {
                      stat.label
                    }
                  </p>
                </div>
              )
            )}
          </div>
        </section>

        {/* ====================================================
            SERVICES
        ==================================================== */}

        <section
          className="
            overflow-hidden

            bg-[#FFF5F8]

            pb-7
            pt-9

            sm:pb-8
            sm:pt-10

            md:px-12
            md:pb-10
            md:pt-16

            lg:pb-10
            lg:pt-16
          "
        >
          {/* HEADING */}

          <div
            className="
              px-6
              text-center
            "
          >
            <div
              className="
                flex
                items-center
                justify-center
                gap-3
              "
            >
              <span
                className="
                  h-px
                  w-7
                  bg-[#E75480]/30

                  sm:w-9
                "
              />

              <p
                className="
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[3.5px]

                  text-[#E75480]

                  sm:text-[10px]
                  sm:tracking-[4px]
                "
              >
                Our Services
              </p>

              <span
                className="
                  h-px
                  w-7
                  bg-[#E75480]/30

                  sm:w-9
                "
              />
            </div>

            <h2
              className="
                mt-3

                font-serif

                text-[36px]
                leading-[1.05]

                text-[#3A2A2F]

                sm:text-[42px]

                md:text-[46px]
              "
            >
              The Art of{" "}

              <span
                className="
                  italic
                  text-[#E75480]
                "
              >
                Beauty
              </span>
            </h2>

            <p
              className="
                mx-auto
                mt-3
                max-w-xl

                text-[11px]
                leading-5

                text-[#8A6F78]

                sm:text-xs
                sm:leading-6
              "
            >
              Thoughtfully delivered beauty services designed around care,
              confidence and you.
            </p>
          </div>

          {/* MOBILE SERVICES */}

          <div
            className="
              mt-7

              md:hidden
            "
          >
            <div
              className="
                flex
                snap-x
                snap-mandatory

                gap-4

                overflow-x-auto
                scroll-smooth

                px-5
                pb-4

                [scrollbar-width:none]

                [&::-webkit-scrollbar]:hidden
              "
            >
              {services.map(
                (
                  service,
                  index
                ) => (
                  <div
                    key={
                      service._id ||
                      index
                    }
                    className="
                      w-[76vw]
                      max-w-[300px]

                      shrink-0
                      snap-center
                    "
                  >
                    <ServiceCard
                      serviceId={
                        service._id
                      }
                      slug={
                        service.slug
                      }
                      compact
                      available={
                        service.available !==
                        false
                      }
                      title={
                        service.title
                      }
                      description={
                        service.description
                      }
                      image={
                        service.image ||
                        ""
                      }
                      startingPrice={getStartingPrice(
                        service
                      )}
                      maxPrice={
                        service.maxPrice ??
                        null
                      }
                    />
                  </div>
                )
              )}
            </div>

            {services.length >
              1 && (
              <div
                className="
                  mt-1

                  flex
                  items-center
                  justify-center
                  gap-3
                "
              >
                <span
                  className="
                    h-px
                    w-7
                    bg-[#E75480]/20
                  "
                />

                <p
                  className="
                    text-[8px]
                    font-medium
                    uppercase
                    tracking-[2.5px]

                    text-[#8A6F78]/55
                  "
                >
                  Swipe to explore
                </p>

                <span
                  className="
                    h-px
                    w-7
                    bg-[#E75480]/20
                  "
                />
              </div>
            )}
          </div>

          {/* DESKTOP SERVICES */}

          <div
            className="
              mx-auto
              mt-8

              hidden
              max-w-5xl

              gap-5

              md:grid
              md:grid-cols-2

              lg:mt-9
              lg:grid-cols-3
              lg:gap-6
            "
          >
            {services.map(
              (
                service,
                index
              ) => (
                <ServiceCard
                  key={
                    service._id ||
                    index
                  }
                  serviceId={
                    service._id
                  }
                  slug={
                    service.slug
                  }
                  compact
                  available={
                    service.available !==
                    false
                  }
                  title={
                    service.title
                  }
                  description={
                    service.description
                  }
                  image={
                    service.image ||
                    ""
                  }
                  startingPrice={getStartingPrice(
                    service
                  )}
                  maxPrice={
                    service.maxPrice ??
                    null
                  }
                />
              )
            )}
          </div>

          {/* VIEW ALL */}

          <div
            className="
              mt-7

              flex
              justify-center

              px-6

              md:mt-7

              lg:mt-8
            "
          >
            <button
              type="button"
              onClick={() =>
                navigate(
                  "/services"
                )
              }
              className="
                group

                inline-flex
                items-center
                justify-center
                gap-3

                rounded-full

                border
                border-[#E75480]/25

                bg-white

                px-7
                py-3

                text-[9px]
                font-semibold
                uppercase
                tracking-[2.2px]

                text-[#E75480]

                shadow-[0_5px_18px_rgba(58,42,47,0.035)]

                transition-all
                duration-300

                hover:-translate-y-0.5
                hover:border-[#E75480]
                hover:bg-[#E75480]
                hover:text-white
                hover:shadow-[0_9px_24px_rgba(231,84,128,0.16)]

                sm:px-8
                sm:py-3.5
                sm:text-[10px]
              "
            >
              View All Services

              <span
                className="
                  text-sm
                  leading-none

                  transition-transform
                  duration-300

                  group-hover:translate-x-1
                "
              >
                →
              </span>
            </button>
          </div>
        </section>

        {/* ====================================================
            GALLERY
        ==================================================== */}

        <Gallery
          embedded
        />

        {/* ====================================================
            BRANCHES
        ==================================================== */}

        <section
          className="
            bg-white

            px-4
            pb-10
            pt-8

            sm:px-6
            sm:pb-12
            sm:pt-10

            md:px-8
            md:py-20

            lg:px-12
            lg:py-24
          "
        >
          {/* HEADING */}

          <div
            className="
              text-center
            "
          >
            <p
              className="
                text-[10px]
                uppercase
                tracking-[4px]

                text-[#E75480]

                sm:text-xs
              "
            >
              Our Branches
            </p>

            <h2
              className="
                mt-3

                font-serif

                text-[38px]
                leading-tight

                text-[#3A2A2F]

                sm:mt-4
                sm:text-5xl
              "
            >
              Visit{" "}

              <span
                className="
                  italic
                  text-[#E75480]
                "
              >
                Nirjara
              </span>
            </h2>

            <div
              className="
                mx-auto
                mt-5

                h-px
                w-16

                bg-[#E75480]/40

                sm:mt-6
                sm:w-20
              "
            />
          </div>

          {/* ==================================================
              MOBILE + TABLET BRANCHES
          ================================================== */}

          {visibleBranches.length >
            0 && (
            <div
              className="
                relative

                mx-auto
                mt-10

                w-full
                max-w-[680px]

                sm:mt-12

                md:mt-14

                lg:hidden
              "
              onMouseEnter={() =>
                setIsBranchHovered(
                  true
                )
              }
              onMouseLeave={() =>
                setIsBranchHovered(
                  false
                )
              }
            >
              {/* VIEWPORT */}

              <div
                className="
                  w-full
                  overflow-hidden
                  rounded-[24px]
                "
              >
                {/* TRACK */}

                <div
                  className="
                    flex
                    w-full

                    transition-transform
                    duration-700
                    ease-in-out
                  "
                  style={{
                    transform:
                      `translateX(-${
                        currentBranch *
                        100
                      }%)`,
                  }}
                >
                  {visibleBranches.map(
                    (
                      branch,
                      index
                    ) => (
                      <div
                        key={`${branch.name}-mobile-${index}`}
                        className="
                          w-full
                          min-w-full

                          shrink-0
                          basis-full
                        "
                      >
                        <div
                          className="
                            mx-auto

                            w-[90%]
                            max-w-[340px]

                            min-[400px]:max-w-[360px]

                            sm:w-[82%]
                            sm:max-w-[420px]

                            md:w-[62%]
                            md:max-w-[460px]
                          "
                        >
                          <BranchCard
                            number={String(
                              index +
                                1
                            ).padStart(
                              2,
                              "0"
                            )}
                            name={
                              branch.name
                            }
                            address={
                              branch.address
                            }
                            openingHours={
                              branch.openingHours
                            }
                            phone={
                              branch.phone
                            }
                            label={
                              branch.label
                            }
                            mapUrl={
                              branch.mapUrl
                            }
                            active={
                              branch.active
                            }
                          />
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* PREVIOUS */}

              {visibleBranches.length >
                1 && (
                <button
                  type="button"
                  aria-label="Previous branch"
                  onClick={
                    previousBranch
                  }
                  className="
                    absolute
                    left-2
                    top-1/2
                    z-20

                    flex
                    h-10
                    w-10
                    -translate-y-1/2

                    items-center
                    justify-center

                    rounded-full

                    border
                    border-[#E75480]/25

                    bg-white/95

                    font-serif
                    text-2xl
                    text-[#E75480]

                    shadow-[0_8px_25px_rgba(58,42,47,0.12)]

                    backdrop-blur-md

                    transition-all
                    duration-300

                    hover:border-[#E75480]
                    hover:bg-[#E75480]
                    hover:text-white

                    sm:left-4
                    sm:h-11
                    sm:w-11

                    md:left-5
                    md:h-12
                    md:w-12
                    md:text-3xl
                  "
                >
                  ‹
                </button>
              )}

              {/* NEXT */}

              {visibleBranches.length >
                1 && (
                <button
                  type="button"
                  aria-label="Next branch"
                  onClick={
                    nextBranch
                  }
                  className="
                    absolute
                    right-2
                    top-1/2
                    z-20

                    flex
                    h-10
                    w-10
                    -translate-y-1/2

                    items-center
                    justify-center

                    rounded-full

                    border
                    border-[#E75480]/25

                    bg-white/95

                    font-serif
                    text-2xl
                    text-[#E75480]

                    shadow-[0_8px_25px_rgba(58,42,47,0.12)]

                    backdrop-blur-md

                    transition-all
                    duration-300

                    hover:border-[#E75480]
                    hover:bg-[#E75480]
                    hover:text-white

                    sm:right-4
                    sm:h-11
                    sm:w-11

                    md:right-5
                    md:h-12
                    md:w-12
                    md:text-3xl
                  "
                >
                  ›
                </button>
              )}

              {/* DOTS */}

              {visibleBranches.length >
                1 && (
                <div
                  className="
                    mt-6

                    flex
                    items-center
                    justify-center
                    gap-2
                  "
                >
                  {visibleBranches.map(
                    (
                      branch,
                      index
                    ) => (
                      <button
                        key={`${branch.name}-dot-${index}`}
                        type="button"
                        aria-label={`Show ${branch.name}`}
                        onClick={() =>
                          setCurrentBranch(
                            index
                          )
                        }
                        className={`
                          h-2
                          rounded-full

                          transition-all
                          duration-500

                          ${
                            currentBranch ===
                            index
                              ? "w-8 bg-[#E75480]"
                              : "w-2 bg-[#E75480]/20 hover:bg-[#E75480]/50"
                          }
                        `}
                      />
                    )
                  )}
                </div>
              )}

              {/* COUNTER */}

              <p
                className="
                  mt-4

                  text-center

                  text-[8px]
                  font-medium
                  uppercase
                  tracking-[3px]

                  text-[#8A6F78]/60

                  sm:text-[9px]
                "
              >
                {currentBranch +
                  1}{" "}
                of{" "}
                {
                  visibleBranches.length
                }{" "}
                {visibleBranches.length ===
                1
                  ? "location"
                  : "locations"}
              </p>
            </div>
          )}

          {/* ==================================================
              DESKTOP BRANCHES
          ================================================== */}

          {visibleBranches.length >
            0 && (
            <div className="mx-auto mt-16 hidden w-full max-w-7xl lg:block">
              <div
                id="home-desktop-branch-track"
                ref={desktopBranchTrack}
                onScroll={(event) => {
                  const track = event.currentTarget;
                  const maxScroll = track.scrollWidth - track.clientWidth;
                  if (maxScroll <= 0) return;

                  setDesktopBranchPosition(
                    Math.round((track.scrollLeft / maxScroll) * lastDesktopBranchPosition)
                  );
                }}
                className={`grid items-stretch gap-5 xl:gap-8 ${
                  activeBranches > 3
                    ? "grid-flow-col auto-cols-[calc((100%_-_2.5rem)/3)] snap-x snap-mandatory overflow-x-auto overscroll-x-contain motion-safe:scroll-smooth [scrollbar-width:none] -mx-4 -mt-3 -mb-8 scroll-px-4 px-4 pt-3 pb-14 xl:-mx-7 xl:auto-cols-[calc((100%_-_4rem)/3)] xl:scroll-px-7 xl:px-7"
                    : "grid-cols-3"
                }`}
              >
                {visibleBranches.map((branch, index) => (
                  <div
                    key={branch._id ?? `${branch.name}-desktop-${index}`}
                    className="h-full min-w-0 snap-start"
                  >
                    <BranchCard
                      number={String(index + 1).padStart(2, "0")}
                      name={branch.name}
                      address={branch.address}
                      openingHours={branch.openingHours}
                      phone={branch.phone}
                      label={branch.label}
                      mapUrl={branch.mapUrl}
                      active={branch.active}
                    />
                  </div>
                ))}
              </div>
              {lastDesktopBranchPosition > 0 && (
                <div className="mt-6 flex justify-center">
                  {Array.from({ length: lastDesktopBranchPosition + 1 }, (_, position) => {
                    const isCurrent = position === Math.min(desktopBranchPosition, lastDesktopBranchPosition);

                    return (
                      <button
                        key={position}
                        type="button"
                        aria-label={`Show branches ${position + 1} to ${position + 3}`}
                        aria-controls="home-desktop-branch-track"
                        aria-current={isCurrent ? "true" : undefined}
                        className="group flex h-7 min-w-7 items-center justify-center rounded-full px-1 focus-visible:outline-2 focus-visible:outline-[#E75480]"
                        onClick={() => {
                          const track = desktopBranchTrack.current;
                          if (!track) return;

                          const maxScroll = track.scrollWidth - track.clientWidth;
                          track.scrollTo({ left: (position / lastDesktopBranchPosition) * maxScroll });
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-2 rounded-full motion-safe:transition-all ${
                            isCurrent
                              ? "w-8 bg-[#E75480]"
                              : "w-2 bg-[#E75480]/20 group-hover:bg-[#E75480]/50"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* BOTTOM LABEL */}

          {visibleBranches.length >
            0 && (
            <div
              className="
                mx-auto
                mt-12

                hidden
                items-center
                justify-center
                gap-4

                lg:flex
              "
            >
              <span
                className="
                  h-px
                  w-8
                  bg-[#E75480]/30
                "
              />

              <p
                className="
                  text-[9px]
                  uppercase
                  tracking-[4px]

                  text-[#8A6F78]/70
                "
              >
                {
                  activeBranches
                }{" "}
                {activeBranches ===
                1
                  ? "Location"
                  : "Locations"}{" "}
                • One Nirjara Experience
              </p>

              <span
                className="
                  h-px
                  w-8
                  bg-[#E75480]/30
                "
              />
            </div>
          )}

          {/* EMPTY */}

          {visibleBranches.length ===
            0 && (
            <div
              className="
                mx-auto
                mt-14
                max-w-xl
                text-center
              "
            >
              <p
                className="
                  font-serif
                  text-xl
                  italic

                  text-[#8A6F78]
                "
              >
                Our branch information is currently being updated.
              </p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
