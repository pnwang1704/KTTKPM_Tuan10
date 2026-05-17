package com.fooddelivery.food.config;

import com.fooddelivery.food.entity.Food;
import com.fooddelivery.food.repository.FoodRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    private final FoodRepository foodRepository;

    @Override
    public void run(String... args) throws Exception {
        if (foodRepository.count() == 0) {
            foodRepository.saveAll(Arrays.asList(
                Food.builder()
                    .name("Margherita Pizza")
                    .description("Classic Italian pizza with fresh tomatoes, mozzarella cheese, and sweet basil.")
                    .price(10.99)
                    .imageUrl("https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=600&q=80")
                    .category("Pizza")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("Pepperoni Pizza")
                    .description("Spicy pepperoni, mozzarella cheese, and rich tomato sauce on a crispy crust.")
                    .price(12.99)
                    .imageUrl("https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80")
                    .category("Pizza")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("BBQ Chicken Pizza")
                    .description("Grilled chicken, tangy BBQ sauce, red onions, and melted cilantro.")
                    .price(13.99)
                    .imageUrl("https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80")
                    .category("Pizza")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("Classic Beef Burger")
                    .description("Juicy beef patty with lettuce, tomato, pickles, and our signature burger sauce.")
                    .price(8.99)
                    .imageUrl("https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80")
                    .category("Burger")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("Cheeseburger Deluxe")
                    .description("Thick beef patty topped with double cheddar cheese, fresh onions, and mustard.")
                    .price(9.99)
                    .imageUrl("https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80")
                    .category("Burger")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("Double Bacon Burger")
                    .description("Two flame-grilled patties, crispy applewood smoked bacon, and melted Swiss cheese.")
                    .price(11.99)
                    .imageUrl("https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80")
                    .category("Burger")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("Creamy Carbonara")
                    .description("Spaghetti tossed with egg yolks, hard cheese, cured pork guanciale, and black pepper.")
                    .price(11.49)
                    .imageUrl("https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=600&q=80")
                    .category("Pasta")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("Spaghetti Bolognese")
                    .description("Traditional meat sauce made from beef, pork, and tomatoes over al dente spaghetti.")
                    .price(10.49)
                    .imageUrl("https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80")
                    .category("Pasta")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("Baked Lasagna")
                    .description("Layered pasta sheets with rich bolognese, smooth bechamel sauce, and bubbling cheese.")
                    .price(12.49)
                    .imageUrl("https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=600&q=80")
                    .category("Pasta")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("Classic Coca Cola")
                    .description("Refreshing ice-cold classic soda.")
                    .price(1.99)
                    .imageUrl("https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80")
                    .category("Drink")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("Fresh Orange Juice")
                    .description("Freshly squeezed sweet and pulpy orange juice.")
                    .price(3.49)
                    .imageUrl("https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=600&q=80")
                    .category("Drink")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("Tiramisu")
                    .description("Elegant Italian coffee-flavored dessert with ladyfingers, mascarpone cheese, and cocoa.")
                    .price(5.99)
                    .imageUrl("https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80")
                    .category("Dessert")
                    .available(true)
                    .build(),
                Food.builder()
                    .name("Chocolate Lava Cake")
                    .description("Warm chocolate cake with a rich liquid chocolate center served fresh.")
                    .price(6.49)
                    .imageUrl("https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80")
                    .category("Dessert")
                    .available(true)
                    .build()
            ));
        }
    }
}
