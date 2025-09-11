import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Truck, Shield, ArrowRight } from "lucide-react";
import Navigation from "@/components/Navigation";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Navigation */}
      <Navigation />
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-card to-background py-20 lg:py-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-slide-in-left">
              <div className="space-y-4">
                <Badge variant="secondary" className="w-fit animate-scale-in animate-delay-200">
                  New Collection Available
                </Badge>
                <h1 className="text-4xl lg:text-6xl font-bold text-foreground text-balance animate-fade-in-up animate-delay-100">
                  Discover Your Perfect Style
                </h1>
                <p className="text-xl text-muted-foreground text-pretty max-w-lg animate-fade-in-up animate-delay-200">
                  Shop the latest trends with confidence. Quality products, fast shipping, and exceptional service.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up animate-delay-300">
                <Button size="lg" className="text-lg px-8 hover:scale-105 transition-transform duration-200">
                  Shop Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="text-lg px-8 bg-transparent hover:scale-105 transition-transform duration-200"
                >
                  View Collection
                </Button>
              </div>
              <div className="flex items-center gap-8 pt-4 animate-fade-in-up animate-delay-400">
                <div className="text-center hover:scale-105 transition-transform duration-200">
                  <div className="text-2xl font-bold text-foreground">10K+</div>
                  <div className="text-sm text-muted-foreground">Happy Customers</div>
                </div>
                <div className="text-center hover:scale-105 transition-transform duration-200">
                  <div className="text-2xl font-bold text-foreground">50K+</div>
                  <div className="text-sm text-muted-foreground">Products Sold</div>
                </div>
                <div className="text-center hover:scale-105 transition-transform duration-200">
                  <div className="flex items-center gap-1">
                    <Star className="h-5 w-5 fill-primary text-primary" />
                    <span className="text-2xl font-bold text-foreground">4.9</span>
                  </div>
                  <div className="text-sm text-muted-foreground">Rating</div>
                </div>
              </div>
            </div>
            <div className="relative animate-slide-in-right">
              <div className="aspect-square bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl flex items-center justify-center hover:scale-105 transition-transform duration-300">
                <img
                  src="/modern-fashion-products-showcase.jpg"
                  alt="Featured Products"
                  className="w-full h-full object-cover rounded-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16 animate-fade-in-up">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground">Featured Products</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Discover our handpicked selection of trending items</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((item, index) => (
              <Card
                key={item}
                className={`group cursor-pointer hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 border-border hover:scale-105 animate-fade-in-up animate-delay-${(index + 1) * 100}`}
              >
                <CardContent className="p-0">
                  <div className="aspect-square bg-card rounded-t-lg overflow-hidden">
                    <img
                      src={`/generic-product-display.png?height=300&width=300&query=product ${item} modern style`}
                      alt={`Product ${item}`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="hover:scale-105 transition-transform duration-200">
                        New
                      </Badge>
                      <div className="flex items-center gap-1 hover:scale-105 transition-transform duration-200">
                        <Star className="h-4 w-4 fill-primary text-primary" />
                        <span className="text-sm text-muted-foreground">4.8</span>
                      </div>
                    </div>
                    <h3 className="font-semibold text-foreground">Premium Product {item}</h3>
                    <p className="text-sm text-muted-foreground">High-quality materials and modern design</p>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xl font-bold text-primary">${(item * 29).toFixed(2)}</span>
                      <Button size="sm" className="hover:scale-105 transition-transform duration-200">
                        Add to Cart
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Truck,
                title: "Free Shipping",
                desc: "Free shipping on orders over $50. Fast and reliable delivery.",
                delay: "100",
              },
              {
                icon: Shield,
                title: "Secure Payment",
                desc: "Your payment information is always safe and secure.",
                delay: "200",
              },
              {
                icon: Star,
                title: "Quality Guarantee",
                desc: "30-day return policy. We stand behind our products.",
                delay: "300",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className={`text-center space-y-4 animate-fade-in-up animate-delay-${feature.delay} hover:scale-105 transition-transform duration-300`}
              >
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto hover:bg-primary/20 transition-colors duration-300">
                  <feature.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground animate-fade-in-up">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            <h2 className="text-3xl lg:text-4xl font-bold text-balance">Ready to Start Shopping?</h2>
            <p className="text-xl opacity-90 text-pretty">
              Join thousands of satisfied customers and discover your new favorite products today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button size="lg" variant="secondary" className="text-lg px-8 hover:scale-105 transition-transform duration-200">
                Browse All Products
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary bg-transparent hover:scale-105 transition-all duration-200"
              >
                Create Account
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-primary">Shoply</h3>
              <p className="text-muted-foreground">
                Your trusted online shopping destination for quality products and exceptional service.
              </p>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Shop</h4>
              <div className="space-y-2 text-sm">
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  All Products
                </a>
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  New Arrivals
                </a>
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  Best Sellers
                </a>
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  Sale
                </a>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Support</h4>
              <div className="space-y-2 text-sm">
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  Contact Us
                </a>
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  FAQ
                </a>
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  Shipping Info
                </a>
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  Returns
                </a>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Company</h4>
              <div className="space-y-2 text-sm">
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  About Us
                </a>
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  Privacy Policy
                </a>
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  Terms of Service
                </a>
                <a href="#" className="block text-muted-foreground hover:text-primary transition-colors">
                  Careers
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center">
            <p className="text-muted-foreground text-sm">© 2024 Shoply. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
