package javalab;
class lab2a {
    public static void main(String[] args) {
        
        if (args.length == 0) {
            System.out.println("Please provide a number.");
            return;
        }

        int n = Integer.parseInt(args[0]);

        if (n <= 1) {
            System.out.println(n + " is NOT a Prime Number");
            return;
        }

        if (n == 2) {
            System.out.println(n + " is a Prime Number");
            return;
        }

        if (n % 2 == 0) {
            System.out.println(n + " is NOT a Prime Number");
            return;
        }

        for (int i = 3; i * i <= n; i += 2) {
            if (n % i == 0) {
                System.out.println(n + " is NOT a Prime Number");
                return;
            }
        }

        System.out.println(n + " is a Prime Number");
    }
}