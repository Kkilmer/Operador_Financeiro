import {
  Baby,
  BadgeDollarSign,
  Banknote,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  Car,
  Coffee,
  CreditCard,
  Dumbbell,
  Film,
  Flame,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  MoreHorizontal,
  Music,
  PawPrint,
  Percent,
  Phone,
  PiggyBank,
  Pill,
  Plane,
  Receipt,
  Repeat,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  TrendingUp,
  Tv,
  Utensils,
  Wallet,
  Wifi,
  Wrench,
  Zap,
  Droplets,
} from "lucide-react";

export const CATEGORY_COLOR_OPTIONS = [
  { label: "Verde", value: "#10B981" },
  { label: "Azul", value: "#2563EB" },
  { label: "Marinho", value: "#1E3A8A" },
  { label: "Roxo", value: "#8B5CF6" },
  { label: "Rosa", value: "#EC4899" },
  { label: "Vermelho", value: "#EF4444" },
  { label: "Amarelo", value: "#F59E0B" },
  { label: "Laranja", value: "#F97316" },
  { label: "Cinza", value: "#64748B" },
] as const;

export const CATEGORY_ICON_OPTIONS = [
  // Originais (mantidos para compatibilidade total com o banco)
  { label: "Mercado", value: "mercado" },
  { label: "Casa", value: "casa" },
  { label: "Saúde", value: "saude" },
  { label: "Transporte", value: "transporte" },
  { label: "Restaurante", value: "restaurante" },
  { label: "Lazer", value: "lazer" },
  { label: "Roupa", value: "roupa" },
  { label: "Beleza", value: "beleza" },
  { label: "Presente", value: "presente" },
  { label: "Educação", value: "educacao" },
  { label: "Assinatura", value: "assinatura" },
  { label: "Cartão", value: "cartao" },
  { label: "Dinheiro", value: "dinheiro" },
  { label: "Poupança", value: "poupanca" },
  // Novos ícones Lucide (https://lucide.dev/icons/)
  { label: "Carteira", value: "carteira" },
  { label: "Salário", value: "salario" },
  { label: "Investimento", value: "investimento" },
  { label: "Banco", value: "banco" },
  { label: "Trabalho", value: "trabalho" },
  { label: "Impostos", value: "impostos" },
  { label: "Seguro", value: "seguro" },
  { label: "Fatura", value: "fatura" },
  { label: "Compras", value: "compras" },
  { label: "Café", value: "cafe" },
  { label: "Carro", value: "carro" },
  { label: "Combustível", value: "combustivel" },
  { label: "Ônibus", value: "onibus" },
  { label: "Viagem", value: "viagem" },
  { label: "Internet", value: "internet" },
  { label: "Telefone", value: "telefone" },
  { label: "Energia", value: "energia" },
  { label: "Água", value: "agua" },
  { label: "Gás", value: "gas" },
  { label: "Manutenção", value: "manutencao" },
  { label: "Farmácia", value: "farmacia" },
  { label: "Academia", value: "academia" },
  { label: "Pet", value: "pet" },
  { label: "Família", value: "familia" },
  { label: "Livros", value: "livros" },
  { label: "Tecnologia", value: "tecnologia" },
  { label: "Streaming", value: "streaming" },
  { label: "Cinema", value: "cinema" },
  { label: "Música", value: "musica" },
  { label: "Jogos", value: "jogos" },
  { label: "Outros", value: "outros" },
] as const;

type CategoryIconGlyphProps = {
  icon?: string | null;
  className?: string;
};

export function getCategoryIconLabel(icon?: string | null) {
  return CATEGORY_ICON_OPTIONS.find((option) => option.value === icon)?.label ?? "Outros";
}

export function CategoryIconGlyph({ icon, className = "size-5" }: CategoryIconGlyphProps) {
  const props = { className, strokeWidth: 1.8, "aria-hidden": true as const };

  switch (icon) {
    case "mercado":
      return <ShoppingCart {...props} />;
    case "casa":
      return <Home {...props} />;
    case "saude":
      return <HeartPulse {...props} />;
    case "transporte":
      return <Car {...props} />;
    case "restaurante":
      return <Utensils {...props} />;
    case "lazer":
      return <Star {...props} />;
    case "roupa":
      return <Shirt {...props} />;
    case "beleza":
      return <Sparkles {...props} />;
    case "presente":
      return <Gift {...props} />;
    case "educacao":
      return <GraduationCap {...props} />;
    case "assinatura":
      return <Repeat {...props} />;
    case "cartao":
      return <CreditCard {...props} />;
    case "dinheiro":
      return <Banknote {...props} />;
    case "poupanca":
      return <PiggyBank {...props} />;
    case "carteira":
      return <Wallet {...props} />;
    case "salario":
      return <BadgeDollarSign {...props} />;
    case "investimento":
      return <TrendingUp {...props} />;
    case "banco":
      return <Building2 {...props} />;
    case "trabalho":
      return <Briefcase {...props} />;
    case "impostos":
      return <Percent {...props} />;
    case "seguro":
      return <ShieldCheck {...props} />;
    case "fatura":
      return <Receipt {...props} />;
    case "compras":
      return <ShoppingBag {...props} />;
    case "cafe":
      return <Coffee {...props} />;
    case "carro":
      return <Car {...props} />;
    case "combustivel":
      return <Fuel {...props} />;
    case "onibus":
      return <Bus {...props} />;
    case "viagem":
      return <Plane {...props} />;
    case "internet":
      return <Wifi {...props} />;
    case "telefone":
      return <Phone {...props} />;
    case "energia":
      return <Zap {...props} />;
    case "agua":
      return <Droplets {...props} />;
    case "gas":
      return <Flame {...props} />;
    case "manutencao":
      return <Wrench {...props} />;
    case "farmacia":
      return <Pill {...props} />;
    case "academia":
      return <Dumbbell {...props} />;
    case "pet":
      return <PawPrint {...props} />;
    case "familia":
      return <Baby {...props} />;
    case "livros":
      return <BookOpen {...props} />;
    case "tecnologia":
      return <Laptop {...props} />;
    case "streaming":
      return <Tv {...props} />;
    case "cinema":
      return <Film {...props} />;
    case "musica":
      return <Music {...props} />;
    case "jogos":
      return <Gamepad2 {...props} />;
    default:
      return <MoreHorizontal {...props} />;
  }
}
