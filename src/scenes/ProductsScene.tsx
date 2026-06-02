import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Audio,
  Img,
  staticFile,
  Easing,
} from "remotion";
import { colors, fonts, springs } from "../tokens/brand";
import { AnimatedBackground } from "../components/AnimatedBackground";
import { ProductsSceneData } from "../types";

/**
 * ProductsScene — plansza z produktami sklepu Let's Fight
 *
 * Jeśli produkt ma imageUrl, wyświetla prawdziwe zdjęcie z WooCommerce.
 * Jeśli nie ma — pokazuje elegancki placeholder z ikoną.
 *
 * Układ: 2 lub 4 karty produktów w rzędzie.
 * Na górze headline, na dole logo Let's Fight + link do sklepu.
 */
export const ProductsScene: React.FC<{ data: ProductsSceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Nagłówek zjeżdża z góry
  const headlineY = interpolate(frame, [0, 22], [-30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const headlineOpacity = interpolate(frame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Kreska pod nagłówkiem
  const underlineW = interpolate(frame, [10, 36], [0, 220], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Logo i CTA na dole
  const logoOpacity = interpolate(frame, [durationInFrames - 60, durationInFrames - 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fadeOut = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Maksymalnie 4 produkty w rzędzie
  const products = data.products.slice(0, 4);
  const cols = products.length <= 2 ? products.length : Math.min(products.length, 4);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        fontFamily: fonts.family,
        overflow: "hidden",
        opacity: fadeOut,
      }}
    >
      <AnimatedBackground variant="light" />

      {/* Pomarańczowy pasek na górze */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          background: `linear-gradient(90deg, ${colors.teal}, ${colors.tealLight})`,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          padding: "50px 80px 80px",
          gap: 32,
        }}
      >
        {/* Nagłówek */}
        <div
          style={{
            opacity: headlineOpacity,
            transform: `translateY(${headlineY}px)`,
          }}
        >
          <h2
            style={{
              fontSize: 48,
              fontWeight: fonts.weights.bold,
              color: colors.navy,
              margin: "0 0 12px",
              lineHeight: 1.15,
              letterSpacing: "0.5px",
              textTransform: "uppercase",
            }}
          >
            {data.headline}
          </h2>
          <div
            style={{
              height: 4,
              width: underlineW,
              background: `linear-gradient(90deg, ${colors.teal}, ${colors.tealLight})`,
              borderRadius: 2,
            }}
          />
        </div>

        {/* Siatka produktów */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: 24,
            flex: 1,
          }}
        >
          {products.map((product, i) => {
            const delay = 18 + i * 12;
            const cardProgress = spring({ frame: frame - delay, fps, config: springs.pop });
            const cardScale = interpolate(cardProgress, [0, 1], [0.85, 1]);
            const cardOpacity = interpolate(frame - delay, [0, 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: colors.bgWhite,
                  border: `1.5px solid ${colors.borderCard}`,
                  borderRadius: 20,
                  overflow: "hidden",
                  boxShadow: "0 4px 24px rgba(10,10,10,0.08)",
                  opacity: cardOpacity,
                  transform: `scale(${cardScale})`,
                  transformOrigin: "center center",
                }}
              >
                {/* Zdjęcie produktu */}
                <div
                  style={{
                    flex: 1,
                    position: "relative",
                    overflow: "hidden",
                    backgroundColor: colors.bgLight,
                    minHeight: 0,
                  }}
                >
                  {product.imageUrl ? (
                    <Img
                      src={product.imageUrl}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        padding: "16px",
                      }}
                    />
                  ) : (
                    /* Placeholder gdy brak URL */
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 12,
                        background: `linear-gradient(135deg, ${colors.bgLight}, rgba(247,151,22,0.06))`,
                      }}
                    >
                      <span style={{ fontSize: 64 }}>🥊</span>
                      <span
                        style={{
                          fontSize: 16,
                          color: colors.textMuted,
                          textTransform: "uppercase",
                          letterSpacing: "2px",
                        }}
                      >
                        Let's Fight
                      </span>
                    </div>
                  )}

                  {/* Price badge */}
                  {product.price && (
                    <div
                      style={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        backgroundColor: colors.teal,
                        color: colors.textWhite,
                        borderRadius: 10,
                        padding: "6px 14px",
                        fontSize: 20,
                        fontWeight: fonts.weights.bold,
                        letterSpacing: "0.5px",
                      }}
                    >
                      {product.price}
                    </div>
                  )}
                </div>

                {/* Nazwa produktu */}
                <div
                  style={{
                    padding: "16px 20px",
                    borderTop: `2px solid ${colors.teal}`,
                    backgroundColor: colors.bgWhite,
                  }}
                >
                  <p
                    style={{
                      fontSize: cols <= 2 ? 26 : 20,
                      fontWeight: fonts.weights.semibold,
                      color: colors.textDark,
                      margin: 0,
                      lineHeight: 1.3,
                      textAlign: "center",
                    }}
                  >
                    {product.name}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Dół — logo + CTA do sklepu */}
        <div
          style={{
            opacity: logoOpacity,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 12,
            borderTop: `1px solid ${colors.borderCard}`,
          }}
        >
          <Img
            src={staticFile("images/logo.png")}
            style={{ height: 90, objectFit: "contain", display: "block" }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              backgroundColor: colors.teal,
              borderRadius: 12,
              padding: "12px 28px",
            }}
          >
            <span
              style={{
                fontSize: 22,
                fontWeight: fonts.weights.bold,
                color: colors.textWhite,
                letterSpacing: "1px",
                textTransform: "uppercase",
              }}
            >
              sklep.letsfight.pl
            </span>
            <span style={{ fontSize: 20, color: colors.textWhite }}>→</span>
          </div>
        </div>
      </div>

      {data.audioFile && <Audio src={data.audioFile} />}
    </div>
  );
};
