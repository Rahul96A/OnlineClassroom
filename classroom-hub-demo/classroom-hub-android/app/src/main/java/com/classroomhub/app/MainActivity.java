package com.classroomhub.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.Window;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import android.text.InputType;

import java.util.HashSet;
import java.util.Set;

public class MainActivity extends Activity {
    private static final int INK = Color.rgb(25, 43, 38);
    private static final int GREEN = Color.rgb(24, 76, 59);
    private static final int GREEN_SOFT = Color.rgb(229, 240, 232);
    private static final int AMBER = Color.rgb(224, 139, 67);
    private static final int PAPER = Color.rgb(246, 247, 241);
    private static final int MUTED = Color.rgb(106, 119, 111);
    private static final int BORDER = Color.rgb(225, 231, 223);

    private SharedPreferences prefs;
    private String role = "Student";
    private String page = "Home";
    private boolean loggedIn = false;
    private String lastAttachment = "";
    private Set<String> offlineItems = new HashSet<>();
    private LinearLayout root;
    private LinearLayout pageBody;
    private LinearLayout navBar;
    private EditText loginEmail;
    private EditText loginPassword;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        prefs = getSharedPreferences("classroom_demo", MODE_PRIVATE);
        role = prefs.getString("role", "Student");
        loggedIn = prefs.getBoolean("logged_in", false);
        lastAttachment = prefs.getString("attachment", "");
        offlineItems = new HashSet<>(prefs.getStringSet("offline", new HashSet<>()));
        getWindow().setStatusBarColor(PAPER);
        getWindow().setNavigationBarColor(PAPER);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        render();
    }

    private void render() {
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(PAPER);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(0, insets.getSystemWindowInsetTop(), 0, insets.getSystemWindowInsetBottom());
            return insets;
        });
        if (!loggedIn) {
            buildLoginScreen();
            setContentView(root);
            return;
        }

        LinearLayout top = new LinearLayout(this);
        top.setGravity(Gravity.CENTER_VERTICAL);
        top.setPadding(dp(20), dp(16), dp(20), dp(12));
        TextView mark = text("C", 17, Color.WHITE, true);
        mark.setGravity(Gravity.CENTER);
        mark.setBackground(round(GREEN, 14));
        top.addView(mark, new LinearLayout.LayoutParams(dp(38), dp(38)));
        LinearLayout brand = new LinearLayout(this);
        brand.setOrientation(LinearLayout.VERTICAL);
        brand.setPadding(dp(10), 0, 0, 0);
        brand.addView(text("CLASSROOM HUB", 12, GREEN, true));
        brand.addView(text("Learn at your pace", 11, MUTED, false));
        top.addView(brand, new LinearLayout.LayoutParams(0, -2, 1));
        TextView notif = text("●", 14, AMBER, true);
        notif.setGravity(Gravity.CENTER);
        notif.setBackground(round(Color.WHITE, 99));
        top.addView(notif, new LinearLayout.LayoutParams(dp(38), dp(38)));
        root.addView(top);

        LinearLayout roleRow = new LinearLayout(this);
        roleRow.setPadding(dp(20), dp(4), dp(20), dp(12));
        TextView context = text("VIEW AS", 10, MUTED, true);
        context.setGravity(Gravity.CENTER_VERTICAL);
        roleRow.addView(context, new LinearLayout.LayoutParams(0, dp(36), 1));
        roleRow.addView(roleButton("Student"));
        roleRow.addView(roleButton("Teacher"));
        root.addView(roleRow);

        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        pageBody = new LinearLayout(this);
        pageBody.setOrientation(LinearLayout.VERTICAL);
        pageBody.setPadding(dp(20), dp(8), dp(20), dp(24));
        scroll.addView(pageBody);
        root.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));

        navBar = new LinearLayout(this);
        navBar.setGravity(Gravity.CENTER);
        navBar.setPadding(dp(8), dp(8), dp(8), dp(8));
        navBar.setBackgroundColor(Color.WHITE);
        String[] tabs = {"Home", "Learn", "Tests", "Store", "Profile"};
        for (String tab : tabs) navBar.addView(navButton(tab), new LinearLayout.LayoutParams(0, dp(54), 1));
        root.addView(navBar);
        setContentView(root);
        buildPage();
    }

    private void buildLoginScreen() {
        LinearLayout shell = new LinearLayout(this);
        shell.setOrientation(LinearLayout.VERTICAL);
        shell.setPadding(dp(24), dp(24), dp(24), dp(24));
        shell.setGravity(Gravity.CENTER_VERTICAL);

        LinearLayout brandRow = new LinearLayout(this);
        brandRow.setGravity(Gravity.CENTER_VERTICAL);
        TextView mark = text("C", 19, Color.WHITE, true);
        mark.setGravity(Gravity.CENTER);
        mark.setBackground(round(GREEN, 15));
        brandRow.addView(mark, new LinearLayout.LayoutParams(dp(44), dp(44)));
        LinearLayout brand = new LinearLayout(this);
        brand.setOrientation(LinearLayout.VERTICAL);
        brand.setPadding(dp(12), 0, 0, 0);
        brand.addView(text("CLASSROOM HUB", 13, GREEN, true));
        brand.addView(text("Your classroom, in one place", 11, MUTED, false));
        brandRow.addView(brand);
        shell.addView(brandRow);

        TextView welcome = text("Welcome back", 28, INK, true);
        LinearLayout.LayoutParams welcomeLp = new LinearLayout.LayoutParams(-1, -2);
        welcomeLp.topMargin = dp(34);
        shell.addView(welcome, welcomeLp);
        TextView explainer = text("Sign in to continue learning or manage your batches.", 14, MUTED, false);
        LinearLayout.LayoutParams explainerLp = new LinearLayout.LayoutParams(-1, -2);
        explainerLp.topMargin = dp(6);
        explainerLp.bottomMargin = dp(18);
        shell.addView(explainer, explainerLp);

        loginEmail = loginField("Email address", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS);
        loginEmail.setText("student@classroom.demo");
        shell.addView(loginEmail, new LinearLayout.LayoutParams(-1, dp(54)));
        loginPassword = loginField("Password", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        loginPassword.setText("learn123");
        LinearLayout.LayoutParams passwordLp = new LinearLayout.LayoutParams(-1, dp(54));
        passwordLp.topMargin = dp(10);
        shell.addView(loginPassword, passwordLp);

        TextView error = text("", 12, Color.rgb(176, 52, 52), false);
        LinearLayout.LayoutParams errorLp = new LinearLayout.LayoutParams(-1, dp(24));
        errorLp.topMargin = dp(3);
        shell.addView(error, errorLp);
        addLoginButton(shell, "Sign in", GREEN, Color.WHITE, () -> {
            if (!attemptLogin(loginEmail.getText().toString(), loginPassword.getText().toString())) {
                error.setText("That demo email and password do not match.");
            }
        });

        LinearLayout demo = new LinearLayout(this);
        demo.setOrientation(LinearLayout.VERTICAL);
        demo.setPadding(dp(14), dp(13), dp(14), dp(13));
        demo.setBackground(round(Color.WHITE, 18));
        LinearLayout.LayoutParams demoLp = new LinearLayout.LayoutParams(-1, -2);
        demoLp.topMargin = dp(18);
        shell.addView(demo, demoLp);
        demo.addView(text("DEMO ACCOUNTS", 10, GREEN, true));
        demo.addView(text("Student  student@classroom.demo  ·  learn123", 11, INK, false));
        TextView teacher = text("Teacher  teacher@classroom.demo  ·  teach123", 11, INK, false);
        teacher.setPadding(0, dp(5), 0, 0);
        demo.addView(teacher);
        addLoginButton(shell, "Use teacher demo account", Color.WHITE, GREEN, () -> {
            loginEmail.setText("teacher@classroom.demo");
            loginPassword.setText("teach123");
            error.setText("");
        });
        TextView footer = text("Local demo sign-in · no account or network required", 11, MUTED, false);
        footer.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams footerLp = new LinearLayout.LayoutParams(-1, -2);
        footerLp.topMargin = dp(15);
        shell.addView(footer, footerLp);
        root.addView(shell, new LinearLayout.LayoutParams(-1, -1));
    }

    private EditText loginField(String hint, int inputType) {
        EditText input = new EditText(this);
        input.setSingleLine(true);
        input.setTextSize(14);
        input.setTextColor(INK);
        input.setHintTextColor(MUTED);
        input.setHint(hint);
        input.setInputType(inputType);
        input.setPadding(dp(14), 0, dp(14), 0);
        input.setBackground(round(Color.WHITE, 14));
        return input;
    }

    private void addLoginButton(LinearLayout parent, String label, int bg, int fg, Runnable action) {
        TextView button = text(label, 13, fg, true);
        button.setGravity(Gravity.CENTER);
        button.setPadding(dp(10), 0, dp(10), 0);
        button.setBackground(round(bg, 15));
        button.setOnClickListener(v -> action.run());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, dp(48));
        lp.topMargin = dp(6);
        parent.addView(button, lp);
    }

    private boolean attemptLogin(String email, String password) {
        String normalizedEmail = email.trim().toLowerCase();
        if (normalizedEmail.equals("student@classroom.demo") && password.equals("learn123")) {
            role = "Student";
        } else if (normalizedEmail.equals("teacher@classroom.demo") && password.equals("teach123")) {
            role = "Teacher";
        } else {
            return false;
        }
        loggedIn = true;
        page = "Home";
        prefs.edit().putBoolean("logged_in", true).putString("role", role).apply();
        render();
        return true;
    }

    private View roleButton(String name) {
        TextView button = text(name, 12, role.equals(name) ? Color.WHITE : MUTED, true);
        button.setGravity(Gravity.CENTER);
        button.setPadding(dp(15), 0, dp(15), 0);
        button.setBackground(round(role.equals(name) ? GREEN : Color.WHITE, 24));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, dp(34));
        lp.setMargins(dp(4), 0, 0, 0);
        button.setOnClickListener(v -> {
            role = name;
            prefs.edit().putString("role", role).apply();
            render();
        });
        button.setLayoutParams(lp);
        return button;
    }

    private View navButton(String name) {
        LinearLayout item = new LinearLayout(this);
        item.setOrientation(LinearLayout.VERTICAL);
        item.setGravity(Gravity.CENTER);
        String[] glyphs = {"⌂", "◫", "✓", "▣", "○"};
        String[] names = {"Home", "Learn", "Tests", "Store", "Profile"};
        int index = 0;
        for (int i = 0; i < names.length; i++) if (names[i].equals(name)) index = i;
        int color = page.equals(name) ? GREEN : MUTED;
        item.addView(text(glyphs[index], 18, color, true));
        TextView label = text(name, 10, color, page.equals(name));
        label.setPadding(0, dp(3), 0, 0);
        item.addView(label);
        item.setOnClickListener(v -> { page = name; render(); });
        return item;
    }

    private void buildPage() {
        pageBody.removeAllViews();
        switch (page) {
            case "Learn": buildLearn(); break;
            case "Tests": buildTests(); break;
            case "Store": buildStore(); break;
            case "Profile": buildProfile(); break;
            default: buildHome(); break;
        }
    }

    private void buildHome() {
        addSmallLabel("MONDAY, 21 DECEMBER");
        addTitle(role.equals("Student") ? "Good morning, Aarya" : "Good morning, Teacher");
        addBody(role.equals("Student") ? "Your next step is ready when you are." : "Your classroom is moving along well.");

        if (role.equals("Student")) {
            cardStart();
            addPill(pageBody, "JEE MAIN 2027", GREEN_SOFT, GREEN);
            addText(pageBody, "Build your next strong attempt.", 20, INK, true, 12);
            addText(pageBody, "Class 12  ·  Physics, Chemistry, Mathematics", 12, MUTED, false, 8);
            addButton(pageBody, "Continue studying  →", GREEN, Color.WHITE, v -> openLesson("Electrostatics: Electric field"));
            cardEnd();

            addSection("Next class", "VIEW TIMETABLE", () -> { page = "Learn"; render(); });
            simpleCard("Physics · Electrostatics", "Today, 4:30 PM  ·  Room 2", "Starts in 2 hours");
            addSection("Pick up where you left off", "SEE ALL", () -> { page = "Learn"; render(); });
            lessonCard("rec-01", "Electric field and potential", "Physics  ·  18 min  ·  Recorded lesson");
            lessonCard("rec-02", "Chemical bonding essentials", "Chemistry  ·  24 min  ·  Recorded lesson");
            addSection("Fee reminder", "OPEN FEES", () -> { page = "Profile"; render(); });
            feeCard();
        } else {
            cardStart();
            addPill(pageBody, "TODAY AT A GLANCE", GREEN_SOFT, GREEN);
            addText(pageBody, "A focused day for your batches.", 20, INK, true, 10);
            LinearLayout metrics = new LinearLayout(this);
            metric(metrics, "56", "Students");
            metric(metrics, "03", "To review");
            metric(metrics, "04", "Classes");
            currentCard.addView(metrics, new LinearLayout.LayoutParams(-1, -2));
            addButton(pageBody, "＋  Add class material", GREEN, Color.WHITE, v -> pickFile());
            cardEnd();
            addSection("Today’s schedule", "FULL SCHEDULE", () -> toast("Schedule view is part of the demo."));
            simpleCard("Physics · Class 12 JEE", "4:30 PM  ·  Electrostatics", "Room 2");
            simpleCard("Chemistry · Class 11 CBSE", "6:00 PM  ·  Chemical bonding", "Room 1");
            addSection("Needs your attention", "OPEN TESTS", () -> { page = "Tests"; render(); });
            simpleCard("Mock Test 07", "12 submissions waiting for review", "Due today");
            if (!lastAttachment.isEmpty()) {
                addSection("Recent local attachment", "", null);
                simpleCard(lastAttachment, "Attached on this device", "Ready to publish when connected to a classroom service");
            }
        }
        addOfflineHint();
    }

    private void buildLearn() {
        addSmallLabel("YOUR CLASSROOM");
        addTitle(role.equals("Student") ? "Learn" : "Teaching library");
        addBody(role.equals("Student") ? "Recordings and notes from your batches." : "Resources for your assigned batches.");
        addPill(pageBody, "CLASS 12  ·  JEE  ·  PHYSICS", GREEN_SOFT, GREEN);
        addSection("Recorded lessons", "", null);
        lessonCard("rec-01", "Electric field and potential", "Physics  ·  18 min  ·  Chapter 2");
        lessonCard("rec-02", "Chemical bonding essentials", "Chemistry  ·  24 min  ·  Chapter 4");
        lessonCard("rec-03", "Limits and continuity", "Mathematics  ·  21 min  ·  Chapter 1");
        addSection("Study notes", "", null);
        simpleCard("Physics formula sheet", "Electrostatics  ·  4 pages", offlineItems.contains("notes-01") ? "Saved for offline" : "Included with your class");
        addButton(pageBody, "Open sample notes", Color.WHITE, GREEN, v -> openLesson("Physics formula sheet"));
        if (role.equals("Teacher")) {
            addSection("Teacher tools", "", null);
            addButton(pageBody, "＋  Choose a file from this device", GREEN, Color.WHITE, v -> pickFile());
            addBody("The sample app attaches files locally. Publishing to all students needs the institute’s secure content service.");
        }
        addOfflineHint();
    }

    private void buildTests() {
        addSmallLabel("PRACTICE WITH PURPOSE");
        addTitle(role.equals("Student") ? "Tests" : "Assessments");
        addBody(role.equals("Student") ? "Short practice and full-length exam sets." : "Create practice, publish it, and review submissions.");
        if (role.equals("Teacher")) {
            addButton(pageBody, "＋  Create a test", GREEN, Color.WHITE, v -> createTest());
            addSection("Review queue", "", null);
            simpleCard("Mock Test 07 · JEE Main", "12 student submissions", "Review answers");
        }
        addSection(role.equals("Student") ? "Available now" : "Published tests", "", null);
        testCard("JEE Physics · Quick practice", "10 questions  ·  15 min  ·  Physics", "Start practice");
        testCard("NEET Biology · NCERT check", "15 questions  ·  20 min  ·  Biology", "Start practice");
        addSection("Your progress", "", null);
        simpleCard("Last practice", "Physics  ·  8 / 10 correct", "Topic strength: Electric field");
        addOfflineHint();
    }

    private void buildStore() {
        addSmallLabel("CLASSROOM STORE");
        addTitle("Books and supplies");
        addBody("Study essentials selected by your institute.");
        cardStart();
        addPill(pageBody, "DEMO CATALOG", GREEN_SOFT, GREEN);
        addText(pageBody, "Checkout is a preview", 18, INK, true, 8);
        addText(pageBody, "No order or payment is processed in this sample app.", 12, MUTED, false, 0);
        cardEnd();
        productCard("NCERT Physics, Class 12", "Textbook  ·  Pickup from institute", "₹180");
        productCard("JEE practice notebook", "Practice book  ·  200 pages", "₹95");
        productCard("Classroom stationery kit", "Pens, markers, and geometry set", "₹140");
        addOfflineHint();
    }

    private void buildProfile() {
        addSmallLabel("ACCOUNT AND PAYMENTS");
        addTitle(role.equals("Student") ? "Your account" : "Teacher workspace");
        addBody(role.equals("Student") ? "Manage your plan, fee status, and saved learning." : "Manage classroom tools and fee records.");
        cardStart();
        addPill(pageBody, "OPTIONAL APP PLAN", GREEN_SOFT, GREEN);
        addText(pageBody, "Study Plus  ·  ₹99 / month", 17, INK, true, 7);
        addText(pageBody, "Expanded practice insights and a larger offline-download allowance.", 12, MUTED, false, 10);
        addButton(pageBody, "See plan details", Color.WHITE, GREEN, v -> new AlertDialog.Builder(this)
                .setTitle("Study Plus · ₹99/month")
                .setMessage("Demo plan only. Subscription billing and renewals are not connected in this sample.")
                .setPositiveButton("Got it", null).show());
        cardEnd();
        addSection("Coaching fees", "", null);
        feeCard();
        addButton(pageBody, "Pay fee  ·  Demo checkout", GREEN, Color.WHITE, v -> paymentNotice("Coaching fee"));
        addSection("Saved for offline", "", null);
        simpleCard("Your offline library", offlineItems.size() + " sample items saved on this device", "Available without a connection");
        addSection("Help and privacy", "", null);
        simpleCard("Need a hand?", "Contact your institute administrator", "Classroom Hub demo");
        addButton(pageBody, "Sign out", Color.WHITE, GREEN, v -> {
            loggedIn = false;
            prefs.edit().putBoolean("logged_in", false).apply();
            render();
        });
    }

    private void lessonCard(String id, String title, String subtitle) {
        cardStart();
        LinearLayout row = new LinearLayout(this);
        row.setGravity(Gravity.CENTER_VERTICAL);
        TextView play = text("▶", 16, GREEN, true);
        play.setGravity(Gravity.CENTER);
        play.setBackground(round(GREEN_SOFT, 14));
        row.addView(play, new LinearLayout.LayoutParams(dp(42), dp(42)));
        LinearLayout copy = new LinearLayout(this);
        copy.setOrientation(LinearLayout.VERTICAL);
        copy.setPadding(dp(11), 0, 0, 0);
        copy.addView(text(title, 14, INK, true));
        copy.addView(text(subtitle, 11, MUTED, false));
        row.addView(copy, new LinearLayout.LayoutParams(0, -2, 1));
        TextView save = text(offlineItems.contains(id) ? "✓" : "↓", 17, GREEN, true);
        save.setGravity(Gravity.CENTER);
        row.addView(save, new LinearLayout.LayoutParams(dp(36), dp(40)));
        row.setOnClickListener(v -> openLesson(title));
        save.setOnClickListener(v -> toggleOffline(id, title));
        host(pageBody).addView(row);
        cardEnd();
    }

    private void testCard(String title, String details, String button) {
        cardStart();
        addPill(pageBody, "READY WHEN YOU ARE", GREEN_SOFT, GREEN);
        addText(pageBody, title, 16, INK, true, 4);
        addText(pageBody, details, 12, MUTED, false, 10);
        addButton(pageBody, button + "  →", GREEN, Color.WHITE, v -> startQuiz(title));
        cardEnd();
    }

    private void productCard(String name, String detail, String price) {
        cardStart();
        LinearLayout row = new LinearLayout(this);
        row.setGravity(Gravity.CENTER_VERTICAL);
        TextView icon = text("▤", 19, GREEN, true);
        icon.setGravity(Gravity.CENTER);
        icon.setBackground(round(GREEN_SOFT, 14));
        row.addView(icon, new LinearLayout.LayoutParams(dp(46), dp(46)));
        LinearLayout copy = new LinearLayout(this);
        copy.setOrientation(LinearLayout.VERTICAL);
        copy.setPadding(dp(11), 0, dp(4), 0);
        copy.addView(text(name, 14, INK, true));
        copy.addView(text(detail, 11, MUTED, false));
        row.addView(copy, new LinearLayout.LayoutParams(0, -2, 1));
        row.addView(text(price, 14, GREEN, true));
        host(pageBody).addView(row);
        addButton(pageBody, "Add to basket", Color.WHITE, GREEN, v -> paymentNotice("Store item"));
        cardEnd();
    }

    private void feeCard() {
        cardStart();
        LinearLayout row = new LinearLayout(this);
        row.setGravity(Gravity.CENTER_VERTICAL);
        TextView icon = text("₹", 18, AMBER, true);
        icon.setGravity(Gravity.CENTER);
        icon.setBackground(round(Color.rgb(255, 241, 222), 13));
        row.addView(icon, new LinearLayout.LayoutParams(dp(40), dp(40)));
        LinearLayout copy = new LinearLayout(this);
        copy.setOrientation(LinearLayout.VERTICAL);
        copy.setPadding(dp(10), 0, 0, 0);
        copy.addView(text("December tuition", 14, INK, true));
        copy.addView(text("Due 28 December  ·  Ref: DEC-12", 11, MUTED, false));
        row.addView(copy, new LinearLayout.LayoutParams(0, -2, 1));
        row.addView(text("₹5,500", 15, INK, true));
        host(pageBody).addView(row);
        cardEnd();
    }

    private void simpleCard(String title, String subtitle, String trailing) {
        cardStart();
        addText(pageBody, title, 14, INK, true, 4);
        addText(pageBody, subtitle, 12, MUTED, false, 5);
        if (trailing != null && !trailing.isEmpty()) addPill(pageBody, trailing.toUpperCase(), GREEN_SOFT, GREEN);
        cardEnd();
    }

    private void metric(LinearLayout row, String value, String label) {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(0, dp(8), 0, dp(12));
        box.addView(text(value, 20, GREEN, true));
        box.addView(text(label, 10, MUTED, false));
        row.addView(box, new LinearLayout.LayoutParams(0, -2, 1));
    }

    private void addSection(String title, String action, Runnable onClick) {
        LinearLayout row = new LinearLayout(this);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(0, dp(9), 0, dp(2));
        TextView label = text(title, 16, INK, true);
        row.addView(label, new LinearLayout.LayoutParams(0, dp(34), 1));
        if (action != null && !action.isEmpty()) {
            TextView more = text(action, 9, GREEN, true);
            row.addView(more);
            if (onClick != null) row.setOnClickListener(v -> onClick.run());
        }
        pageBody.addView(row);
    }

    private void addSmallLabel(String value) {
        TextView view = text(value, 10, GREEN, true);
        view.setPadding(0, dp(5), 0, dp(4));
        pageBody.addView(view);
    }

    private void addTitle(String value) {
        TextView view = text(value, 27, INK, true);
        view.setPadding(0, 0, 0, dp(2));
        pageBody.addView(view);
    }

    private void addBody(String value) {
        TextView view = text(value, 13, MUTED, false);
        view.setPadding(0, 0, 0, dp(10));
        pageBody.addView(view);
    }

    private void addOfflineHint() {
        TextView hint = text("●  Sample lessons and saved preferences work offline on this device.", 11, GREEN, false);
        hint.setPadding(dp(12), dp(12), dp(12), dp(12));
        hint.setBackground(round(GREEN_SOFT, 16));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.setMargins(0, dp(10), 0, dp(12));
        pageBody.addView(hint, lp);
    }

    private void addPill(LinearLayout parent, String label, int bg, int fg) {
        parent = host(parent);
        TextView pill = text(label, 9, fg, true);
        pill.setPadding(dp(10), dp(6), dp(10), dp(6));
        pill.setBackground(round(bg, 20));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, -2);
        lp.setMargins(0, 0, 0, dp(8));
        parent.addView(pill, lp);
    }

    private void addText(LinearLayout parent, String value, int size, int color, boolean bold, int bottom) {
        parent = host(parent);
        TextView view = text(value, size, color, bold);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.bottomMargin = dp(bottom);
        parent.addView(view, lp);
    }

    private void addButton(LinearLayout parent, String label, int bg, int fg, View.OnClickListener listener) {
        parent = host(parent);
        TextView button = text(label, 13, fg, true);
        button.setGravity(Gravity.CENTER);
        button.setPadding(dp(12), 0, dp(12), 0);
        button.setBackground(round(bg, 16));
        button.setOnClickListener(listener);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, dp(46));
        lp.topMargin = dp(9);
        parent.addView(button, lp);
    }

    private void cardStart() {
        LinearLayout card = new LinearLayout(this);
        card.setTag("card");
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(15), dp(14), dp(15), dp(14));
        card.setBackground(round(Color.WHITE, 20));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(7);
        lp.bottomMargin = dp(5);
        pageBody.addView(card, lp);
        currentCard = card;
    }
    private LinearLayout currentCard;
    private void cardEnd() { currentCard = null; }

    private LinearLayout host(LinearLayout requested) {
        return requested == pageBody && currentCard != null ? currentCard : requested;
    }

    private TextView text(String value, int size, int color, boolean bold) {
        TextView view = new TextView(this);
        view.setText(value);
        view.setTextSize(size);
        view.setTextColor(color);
        view.setTypeface(Typeface.create("sans-serif", bold ? Typeface.BOLD : Typeface.NORMAL));
        view.setGravity(Gravity.CENTER_VERTICAL);
        return view;
    }

    private GradientDrawable round(int color, int radius) {
        GradientDrawable drawable = new GradientDrawable();
        drawable.setColor(color);
        drawable.setCornerRadius(dp(radius));
        if (color == Color.WHITE) drawable.setStroke(dp(1), BORDER);
        return drawable;
    }

    private int dp(int value) { return Math.round(value * getResources().getDisplayMetrics().density); }

    private void toggleOffline(String id, String name) {
        if (offlineItems.contains(id)) {
            offlineItems.remove(id);
            toast("Removed from offline library");
        } else {
            offlineItems.add(id);
            toast(name + " saved for offline");
        }
        prefs.edit().putStringSet("offline", new HashSet<>(offlineItems)).apply();
        render();
    }

    private void openLesson(String name) {
        new AlertDialog.Builder(this)
                .setTitle(name)
                .setMessage("Sample lesson preview\n\nThis classroom demo includes local lesson notes and progress. Connect a media service to stream or download the teacher’s real recording.")
                .setPositiveButton("Save for offline", (d, which) -> toggleOffline("lesson-" + name.hashCode(), name))
                .setNegativeButton("Close", null)
                .show();
    }

    private void startQuiz(String title) {
        String[] choices = {"A.  kQ/r²", "B.  kQ/r", "C.  kQr", "D.  Q/kr²"};
        new AlertDialog.Builder(this)
                .setTitle(title)
                .setMessage("Sample question\n\nThe magnitude of the electric field due to a point charge Q at distance r is:")
                .setSingleChoiceItems(choices, -1, (dialog, which) -> {
                    dialog.dismiss();
                    String result = which == 0 ? "Correct — 1 / 1" : "Answer saved — correct option: A";
                    new AlertDialog.Builder(this).setTitle("Practice result").setMessage(result + "\n\nYour sample attempt is saved on this device.").setPositiveButton("Done", (d, w) -> { prefs.edit().putInt("last_score", which == 0 ? 1 : 0).apply(); }).show();
                })
                .setNegativeButton("Close", null).show();
    }

    private void createTest() {
        new AlertDialog.Builder(this)
                .setTitle("Create a sample test")
                .setMessage("A new draft assessment is ready in this local demo. Publishing it to students requires the classroom service.")
                .setPositiveButton("Got it", null).show();
    }

    private void pickFile() {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("*/*");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        startActivityForResult(intent, 21);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == 21 && resultCode == RESULT_OK && data != null && data.getData() != null) {
            Uri uri = data.getData();
            try { getContentResolver().takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION); }
            catch (SecurityException ignored) { }
            String segment = uri.getLastPathSegment();
            lastAttachment = segment == null ? "Selected class file" : segment;
            prefs.edit().putString("attachment", lastAttachment).apply();
            toast("File attached locally");
            render();
        }
    }

    private void paymentNotice(String item) {
        new AlertDialog.Builder(this)
                .setTitle("Demo checkout")
                .setMessage(item + " checkout is a preview. No payment or order has been created. A verified payment provider and server account are required for real purchases.")
                .setPositiveButton("Close", null).show();
    }

    private void toast(String message) { Toast.makeText(this, message, Toast.LENGTH_SHORT).show(); }
}
