import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import ClothsFloating3D from "./ClothsFloating3D";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

type Locale = "de" | "en" | "ru";
type ColorKey = "red" | "yellow" | "blue" | "green";

const COLOR_STYLE: Record<
    ColorKey,
    { iconBg: string; titleColor: string; align: "left" | "right" }
> = {
  red: {
    iconBg: "from-[#c44569] to-[#e55982]",
    titleColor: "text-[#d56b8b]",
    align: "left",
  },
  yellow: {
    iconBg: "from-[#f1c40f] to-[#f9d71c]",
    titleColor: "text-[#f1c40f]",
    align: "left",
  },
  blue: {
    iconBg: "from-[#5b7c99] to-[#6a8caa]",
    titleColor: "text-[#8aa6bf]",
    align: "right",
  },
  green: {
    iconBg: "from-[#27ae60] to-[#2ecc71]",
    titleColor: "text-[#46d37a]",
    align: "right",
  },
};

function ColorItem({
                     title,
                     text,
                     iconBg,
                     titleColor,
                     align,
                   }: {
  title: string;
  text: string;
  iconBg: string;
  titleColor: string;
  align: "left" | "right";
}) {
  const right = align === "right";

  return (
      <div className={cx("flex items-start gap-4", right && "flex-row-reverse lg:flex-row")}>
        <div
            className={cx(
                "h-12 w-12 shrink-0 rounded-xl",
                "bg-gradient-to-br",
                iconBg,
                "shadow-[0_10px_26px_rgba(0,0,0,0.35)]",
                "ring-1 ring-white/10"
            )}
            aria-hidden="true"
        />
        <div className={cx(right ? "text-right lg:text-left" : "")}>
          <h3 className={cx("text-lg md:text-xl font-semibold mb-2", titleColor)}>
            {title}:
          </h3>
          <p className="text-text-secondary text-sm leading-relaxed">{text}</p>
        </div>
      </div>
  );
}

export default async function AurumPhilosophyAndColors({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const keys: ColorKey[] = ["red", "yellow", "blue", "green"];

  return (
      <>
        {/* ==========================
        Philosophy Section
        ========================== */}
        <section className="max-w-[90rem] mx-auto px-6 md:px-8 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left image */}
            <div className="max-w-md mx-auto lg:mx-0">
              <div
                  className={cx(
                      "relative rounded-2xl p-[3px]",
                      "bg-gradient-to-br from-gold via-gold-light to-gold",
                      "shadow-[0_0_30px_rgba(212,175,55,0.22)]"
                  )}
              >
                <div className="rounded-[14px] overflow-hidden bg-bg/60">
                  <Image
                      src="/images/aurika.jpg"
                      alt="AURUM — Aurika"
                      width={600}
                      height={700}
                      className="w-full h-[360px] sm:h-[440px] lg:h-[500px] object-cover"                      priority={false}
                  />
                </div>
              </div>
            </div>

            {/* Right text */}
            <div className="text-center lg:text-left space-y-6">
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-wide text-gold whitespace-pre-line">
                {t("philosophyBlock.title")}
              </h2>

              <p className="text-text-secondary text-base lg:text-lg leading-relaxed max-w-2xl">
                {t("philosophyBlock.text")}
              </p>

              <div className="pt-2">
                <Link
                    href={`/${locale}/site/ueber-mich`}
                    className={cx(
                        "inline-flex items-center justify-center",
                        "px-8 py-3 rounded-xl",
                        "border border-gold/60 text-gold",
                        "bg-transparent",
                        "hover:bg-gold/10 hover:border-gold/90 hover:text-gold-light",
                        "transition",
                        "shadow-[0_0_22px_rgba(212,175,55,0.12)]"
                    )}
                >
                  {t("philosophyBlock.cta")}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================
        4-Color System Section
        ========================== */}
        <section className="max-w-[90rem] mx-auto px-6 md:px-8 py-16 lg:py-24">
          <h2 className="text-center font-serif text-2xl sm:text-3xl lg:text-4xl text-gold tracking-wide">
            {t("colorSystem.title")}
          </h2>

          <p className="mt-5 text-center text-text-secondary max-w-3xl mx-auto leading-relaxed">
            {t("colorSystem.subtitle")}
          </p>

          <div className="mt-14 grid lg:grid-cols-3 gap-10 lg:gap-14 items-center">
            {/* Left */}
            <div className="space-y-10">
              {keys.slice(0, 2).map((k) => {
                const s = COLOR_STYLE[k];
                return (
                    <ColorItem
                        key={k}
                        title={t(`colorSystem.items.${k}.title`)}
                        text={t(`colorSystem.items.${k}.text`)}
                        iconBg={s.iconBg}
                        titleColor={s.titleColor}
                        align={s.align}
                    />
                );
              })}
            </div>

            {/* Center (3D cloths) */}
            <div className="mx-auto w-full max-w-[420px]">
              <ClothsFloating3D src="/images/cloths.png" />
              <p className="mt-5 text-center text-xs uppercase tracking-[0.35em] opacity-60">
                {t("colorSystem.caption")}
              </p>
            </div>

            {/* Right */}
            <div className="space-y-10">
              {keys.slice(2).map((k) => {
                const s = COLOR_STYLE[k];
                return (
                    <ColorItem
                        key={k}
                        title={t(`colorSystem.items.${k}.title`)}
                        text={t(`colorSystem.items.${k}.text`)}
                        iconBg={s.iconBg}
                        titleColor={s.titleColor}
                        align={s.align}
                    />
                );
              })}
            </div>
          </div>
        </section>
      </>
  );
}