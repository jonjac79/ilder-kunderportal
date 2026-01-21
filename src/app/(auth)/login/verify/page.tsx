import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function VerifyPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Sjekk e-posten din</CardTitle>
          <CardDescription>
            Vi har sendt deg en innloggingslenke. Klikk på lenken i e-posten for
            å logge inn.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-muted-foreground">
          <p>
            Finner du ikke e-posten? Sjekk spam-mappen eller prøv igjen.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
